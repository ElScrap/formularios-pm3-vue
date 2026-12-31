
$("#btn_guardar_ss")
  .find("button")
  .on("click", function () {
    guardarSubrogacionSalvamento();
  });
$("#btn_cancelar_ss")
  .find("button")
  .on("click", function () {
    toggleLabelsWithForms("#subIngresoSS", false, true);
  });
async function cargarCasosParaSS() {
  /*if (!(await isLastSSState("FACTURADO"))) {
    showAlert({
      type: "warning",
      message: "El último movimiento registrado debe estar en estado 'Facturado' para agregar un nuevo movimiento.",
    });
    return;
  }*/
  resetFormIngresoSS();
  let siniestros = getObjectValueGrid("grd_casos_siniestro");
  llenarComboArray({
    list: siniestros.filter(
      (s) =>
        s["grd_casos_estado"] && !["BORRADOR", "POR APERTURAR"].includes(s["grd_casos_estado"].trim())
    ),
    comboId: "frm_ingSS_cobertura",
    mapeo: {
      value: "id_subreclamo",
      text: "grd_casos_cobertura_label",
    },
  });
  consultarSucursales();
  if (siniestros.length == 1) {
    $("#frm_ingSS_cobertura").setValue(siniestros[0]["id_subreclamo"]);
  }
  if (taskData?.element_id == "node_3929") {
    $("#frm_ingSS_tipo").setValue("subrogacion");
    $("#frm_ingSS_valorRecupero").setValue($("#frm_subrogacion_valorRecupero").getValue() || $("#frm_subrogacion_valorRecupero").getValue() || "");
  } else {
    $("#frm_ingSS_tipo").setValue("salvamento");
    $("#frm_ingSS_valorRecupero").setValue($("#frm_reSubasta_valorReal").getValue() || "");
  }

  toggleLabelsWithForms(["#subIngresoSS"], true, true);
  desplegarAcordeon("subIngresoSS", true);
  scrollToElement("#subIngresoSS");
  $("#frm_ingSS_fecha").setValue(new Date().toISOString().slice(0, 19));
  //toggleVisibility("#frm_ingSS_chatarra", taskData?.element_id != "node_3929");
  validarCamposChange();
}

$("#frm_ingSS_cobertura").setOnchange(function () {
  cargarTituloSubSal();
});
function resetFormIngresoSS() {
  $("#89276830669681e49312234044401379").getFields().forEach(field => {
    if (field.getInfo()?.type != "label") {
      field.setValue('');
    }
  });
}
$("#frm_ingSS_identificacion").setOnchange(function (
  fieldID,
  newValue,
  oldValue
) {
  buscarClienteBeneficiarioSS();
});

function buscarClienteBeneficiarioSS() {
  let id = $("#frm_ingSS_identificacion").getValue().trim();
  if (id === "") {
    return;
  }
  showLoader(true);
  getAsyncDatos({
    url: "/sysworkflow/es/3zurich/beesmartec/services/claims/portal/includes/global/externo-services/business.php",
    method: "POST",
    body: {
      num_documento: id, // Parámetro enviado al archivo PHP
      opcion: "consultarClienteContactabilidad",
    },
    type: "form",
  })
    .then((datos) => {
      if (datos && !datos.error && Object.keys(datos).length > 0) {
        showAlert({
          type: "success",
          message: "Datos encontrados para el cliente.",
        });
      } else {
        showAlert({
          type: "info",
          message: "No se encontraron datos para el cliente.",
        });
        console.error("No se encontraron datos para el cliente.");
      }

      $("#frm_ingSS_cliente").setValue(
        datos?.name || datos?.surname ? datos.name + " " + datos.surname : ""
      );
      $("#frm_ingSS_cliente_id").setValue(datos?.entityId || "");
      showLoader(false);
    })
    .catch((error) => {
      console.error("Error al obtener los datos del cliente:", error);
      if (mostrarLoader) showLoader(false);
    });
}

$("#frm_ingSS_sucursal").setOnchange(function (
  newValue,
  oldValue
) {
  consultarPuntosVenta();
});

//Si no es ganadora, quemado recibo de cajo, caso contrario, habilitar para elegir uno.

$("#frm_ingSS_ofertaGanadora").setOnchange(function (
  newValue,
  oldValue) {
  readOnlyField(["#frm_ingSS_tipoDocCartera"], newValue == "NO");
  if (newValue == "NO") {
    $("#frm_ingSS_tipoDocCartera").setValue("RECIBO CAJA RECUPERO");
    $("#frm_ingSS_chatarra").setValue("");
  }
  validarCamposChange();
});

$("#frm_ingSS_tipoDocCartera").setOnchange(function (
  newValue,
  oldValue) {
  validarCamposChange();
});

setControlListener(["frm_ingSS_valorRecupero"], 'input', e => {
  //NUmero con decimales, máximo 2 decimales y sin símbolos
  let value = e.target.value;
  value = value.replace(/,/g, '').replace(/[^0-9.]/g, '');
  const parts = value.split('.');
  if (parts.length > 2) {
    value = parts[0] + '.' + parts.slice(1).join('');
  }
  if (parts[1]?.length > 2) {
    value = parts[0] + '.' + parts[1].slice(0, 2);
  }
  e.target.value = value;
});
setControlListener("frm_ingSS_cantidad", 'input', e => {
  //Solo números enteros hasta 5 dígitos
  e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, 5);
});

setControlListener(["frm_ingSS_identificacion"], 'input', e => {
  //Alafanumerico sin espacios hasta 20 caracteres
  e.target.value = e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 20);
});

$(document).ready(function () {
  consultarSucursales();
});
async function consultarSucursales() {
  let sucursales = await getAsyncDatos({
    url: "/sysworkflow/es/3zurich/beesmartec/services/claims/portal/includes/global/externo-services/catalogo.php",
    method: "POST",
    body: {
      opcion: "consultaSucursales",
    },
  });
  console.log(sucursales);
  llenarSuggestArray({
    list: sucursales,
    comboId: "frm_ingSS_sucursal",
    mapeo: {
      value: "id",
      text: "name",
    }
  })
}

async function consultarPuntosVenta() {
  let sucursal = $("#frm_ingSS_sucursal").getText();
  if (!sucursal) {
    return;
  }
  let sucursales = await getAsyncDatos({
    url: "/sysworkflow/es/3zurich/beesmartec/services/claims/portal/includes/global/externo-services/catalogo.php",
    method: "POST",
    body: {
      opcion: "consultaPuntosVenta"
    },
  });
  sucursal = sucursal.toLowerCase() + " fs";
  let puntosVentaSucursal = sucursales.filter(pv => (pv.name.toLowerCase()) == sucursal);
  if (puntosVentaSucursal.length == 0) {
    showAlert({
      type: "warning",
      message: "No se encontraron puntos de venta para la sucursal seleccionada. Por favor, seleccione otra sucursal.",
    });
    $("#frm_ingSS_sucursal").setValue("");
  }
  $("#frm_ingSS_puntoVenta").setValue(puntosVentaSucursal[0]?.id || "");
}

function cargarTituloSubSal() {
  let reserva = $("#frm_ingSS_cobertura").getValue();
  let tituloElement = $("#lblIngresoSSForm span span span");
  if (!reserva || reserva.trim() === "") {
    let oldTitulo = tituloElement.html().split("<br>")[0];
    tituloElement.html(oldTitulo);
    return;
  }
  let siniestro = findInGrid({
    gridId: "grd_casos_siniestro",
    fieldId: "id_subreclamo",
    valueToFind: reserva,
  });
  if (!siniestro) {
    let oldTitulo = tituloElement.html().split("<br>")[0];
    tituloElement.html(oldTitulo);
    return;
  }
  siniestro = siniestro.data;
  setTimeout(() => {
    let newTitulo = `<div style="margin-top: 10px;"><b>Caso: </b>${siniestro.grd_casos_numero} - <b>Cobertura: </b>${siniestro.grd_casos_cobertura_label} - <b>Clase: </b>${siniestro.grd_casos_clase_label} - <b>Tipo: </b>${siniestro.grd_casos_tipo_label} - <b>Tipo de daño: </b>${siniestro.tipo_danio}</div>`;
    let oldTitulo = tituloElement.html().split("<br>")[0];
    tituloElement.html(oldTitulo + "<br>" + newTitulo);
  }, 500);
}

function validarCamposChange() {
  toggleVisibility("#frm_ingSS_chatarra", $("#frm_ingSS_tipoDocCartera").getValue() == "FACTURA SALVAMENTO");
}