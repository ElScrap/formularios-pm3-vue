
window.tipoMovimiento = ""; //GASTO o PAGO_DE_INDEMNIZACIONES
$("#frm_pagos_tipo_pago")
  .find(".control-label")
  .prepend($("#frm_pagos_tipo_pago").find(".glyphicon-info-sign"));
$("#frm_pagos_tipo_pago").find(".glyphicon-info-sign").css({
  paddingLeft: "0",
  paddingRight: "5px",
  float: "none",
});
async function cargarCasosParaPagosGastos(tipoMovimiento = "GASTO", isEdit = false) {
  $(
    '#frm_pagos_tipo_pago .radio:has([value="TRANSFERENCIA_AUTOMATICA"])'
  ).hide();
  showLoader(true);
  toggleLabelsWithForms("#subPagoIndemnizaciones", true);
  toggleValidationForm(true, "43445175768dd5b53b8a5d3038637548");
  toggleValidationForm(true, "80616088868dd55b5c4fd38041474588");
  desplegarAcordeon("subPagoIndemnizaciones");

  window.tipoMovimiento = tipoMovimiento || "GASTO";
  toggleVisibility(
    [
      "#frm_pagos_generaExclusion",
      "#frm_pagos_generaRasa",
      "#frm_pagos_descontarRasa",
      "#frm_pagos_esPagoExgracia",
      "#frm_pagos_generaND",
      "#frm_pagos_valorRasa",
      "#frm_combo_valor_deducible2",
      "#pnlResumenRasa", "#pnlResumen", "#frm_combo_valor_deducible", "#frm_combo_item_deducible2", "#frm_pagos_deducible"
    ],
    tipoMovimiento === "PAGO_DE_INDEMNIZACIONES"
  );
  toggleVisibility("#frm_pagos_orden", false);
  let optionsPagos = ["LIQUIDACION", "PAGO_PARCIAL", "ANTICIPO"];
  let optionsGastos = ["ANTICIPO_GASTO", "GASTO", "GASTO_AJUSTADOR"];
  // Primero ocultamos todos los radios de ambas listas
  [...optionsPagos, ...optionsGastos].forEach((opt) => {
    $('#frm_pagos_tipo .radio:has([value="' + opt + '"])').hide();
  });
  if (tipoMovimiento === "PAGO_DE_INDEMNIZACIONES") {
    optionsPagos.forEach((opt) => {
      $('#frm_pagos_tipo .radio:has([value="' + opt + '"])').show();
    });
  } else {
    optionsGastos.forEach((opt) => {
      $('#frm_pagos_tipo .radio:has([value="' + opt + '"])').show();
    });
  }
  let siniestros = await getCoberturasTransaccionables(isEdit);

  console.log('Siniestros para pagos/gastos:', siniestros);
  llenarComboArray({
    list: siniestros,
    comboId: "frm_pagos_cobertura",
    mapeo: {
      value: "id_subreclamo",
      text: "grd_casos_cobertura_label",
    },
  });

  if (siniestros.length == 1) {
    $("#frm_pagos_cobertura").setValue(siniestros[0]["id_subreclamo"]);
  }

  cargarDeducible();
  cargarPartesInvolucradasCombo();

  let today = new Date();
  $("#frm_pagos_fecha").setValue(
    today.toISOString().substring(0, 10) +
    " " +
    today.toTimeString().substring(0, 5)
  );
  $("#frm_fecha_tentativa_pago").setValue(today.toISOString().substring(0, 10) +
    " " +
    today.toTimeString().substring(0, 5));
  validarPagosDatosAdministrativos();
  toggleVisibility(["#frm_combo_item_deducible"], false);

  cargarTituloPagoGasto();
  $("#frm_pagos_generaRasa").setValue($("#frm_chkCoberturas_aplicaRasa")?.getValue() || "");
  $("#frm_combo_valor_deducible2").setValue($("#frm_chkCoberturas_aplicaDeducible")?.getValue() || "");
  $("#frm_pagos_infraseguro").setValue($("#frm_chkCoberturas_valorInfra")?.getValue() || "");
  $("#frm_pagos_depreciacion").setValue($("#frm_chkCoberturas_valorDepre")?.getValue() || "");
  //cargarFacturasDelCaso?.();
  showLoader(false);
  scrollToElement("#subPagoIndemnizaciones");
}

async function openSectionPagoGasto(type) {
  /*if (caseData?.ramo_bpm == "motor") {
    let tri_isOrdenSalidaComplete = caseData?.tri_isOrdenSalidaComplete == "SI";
    let tri_pathPT = (caseData?.tri_pathPT || "") == "SI";
    if (!tri_isOrdenSalidaComplete && !tri_pathPT) {
      showAlert({
        type: "warning",
        message: "No se puede generar pagos/gastos mientras la orden de salida no esté completa.",
      });
    }
  }*/
  $("#btnCancelarPG").find("button").click();
  $("#msj-aprobador-edit").remove();
  window.currentEditData = null;
  if (await hayMovimientosPendientes?.()) return;
  if (!isAllDocumentsAccepted()) {
    showAlert({
      type: "warning",
      message: "No se pueden generar pagos/gastos mientras existan documentos pendientes de aceptación. Por favor, revise la sección de documentos relacionados y acepte o rechace los documentos pendientes.",
    });
    return;
  }
  resetFormPagosGastos?.();
  cargarCasosParaPagosGastos?.(type);
  toggleVisibility(["#frm_pagos_deducible"], false);

}

$("#frm_combo_valor_deducible").setOnchange(function (newV, oldV) {
  let item = $("#frm_combo_valor_deducible")
    .find('select option[value="' + newV + '"]')
    .data("item");

  console.log(item);
  if (newV) {
    showModal({
      titleImage: "",
      title: "Deducible seleccionado",
      content: `<pre>${item.description || "N/A"}</pre>`,
      okButtonText: "Aceptar",
      okIcon: "far fa-check-circle",
      cancelButtonText: "",
    }).then((result) => {

    });

    cargarItemdeducible();
    toggleVisibility(["#frm_combo_item_deducible"], true);
    disableField("#frm_pagos_deducible", true);
  } else {
    toggleVisibility(["#frm_combo_item_deducible"], false);
    $("#frm_combo_valor_deducible").setValue("");
    $("#frm_pagos_deducible").setValue("");
    disableField("#frm_pagos_deducible", false);
  }
});

async function calcularRasa() {
  let valorAEnviar = NumberSafe($("#frm_pagos_valor").getValue()) - NumberSafe($("#frm_pagos_infraseguro").getValue());//Mandar a calcular sobre el valor del pago menos el infraseguro
  let resumenFinanciero = await getAsyncDatos({
    url: "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php",
    method: "GET",
    params: {
      action: "getResumenByCaso",
      case_number: caseData?.APP_NUMBER,
      cobertura: $("#frm_pagos_cobertura").getValue(),
      valor_op: valorAEnviar,
      deducible: $("#frm_pagos_deducible").getValue() || 0,
    }
  });
  const controlador = $("#frm_pagos_valorRasa");
  let resumenRasa = resumenFinanciero?.data?.datosRasa?.rasaNetaFinal;
  if ($("#frm_pagos_generaRasa").getValue() != "SI") controlador.setValue("");
  else controlador.setValue(resumenRasa.toFixed(2));
  return resumenFinanciero;
  const fechaOcurrencia = caseData?.frm_siniestroFechaOcurrencia;
  const fechaFinVigencia = $("#frm_chkCoberturas_fechaFinVigencia").getValue() || caseData?.frm_poliza_seleccionada?.validityTo;
  const fechaInicioVigencia = caseData?.frm_poliza_seleccionada?.validityFrom || $("#frm_chkCoberturas_fechaFinVigencia").getValue();

  const valor = NumberSafe($("#frm_pagos_valor").getValue());
  const deducible = NumberSafe($("#frm_pagos_deducible").getValue());
  const valorIndemnizar = valor - deducible;
  let tasaPoliza = NumberSafe($("#frm_cob_totalTasa").text());
  tasaPoliza = tasaPoliza > 0 ? tasaPoliza / 100 : 0;
  const derechoEmision = 0.45;
  const supBancos = 0.035;
  const segCampesino = 0.005;
  const IVA = 0.15;
  const minimoRasa = 7.69; // Valor mínimo de Rasa para todas las lineas
  const minimoRasaNeta =
    ((minimoRasa / (1 + IVA)) - derechoEmision) /
    (1 + supBancos + segCampesino);

  if (!fechaOcurrencia || !fechaFinVigencia) {
    controlador.setValue("");
    return "No se puede calcular Rasa: faltan fechas de ocurrencia o fin de vigencia.";
  }

  const fechaInicio = parseDate(fechaOcurrencia);
  const fechaFin = parseDate(fechaFinVigencia);
  const fechaInicioVig = parseDate(fechaInicioVigencia);
  fechaFin.setFullYear(fechaInicioVig.getFullYear() + 1);

  if (!fechaInicio || !fechaFin) {
    controlador.setValue("");
    return "No se puede calcular Rasa: fechas inválidas.";
  }

  //Calcular solo con las fechas, sin considerar las horas, para evitar problemas de redondeo 
  const diferenciaMs = fechaFin.setHours(0, 0, 0, 0) - fechaInicio.setHours(0, 0, 0, 0);
  const diasDiferencia = Math.ceil(diferenciaMs / (1000 * 60 * 60 * 24));

  const rasaNeta = (valorIndemnizar * diasDiferencia * tasaPoliza) / 365;

  let superBancosValor = rasaNeta * supBancos;
  let segCampValor = rasaNeta * segCampesino;

  let subTotal = rasaNeta + superBancosValor + segCampValor + derechoEmision;

  let valorIVA = subTotal * IVA;
  let resTotal = subTotal + valorIVA;

  if ($("#frm_pagos_generaRasa").getValue() != "SI") controlador.setValue("");
  else controlador.setValue(rasaNeta < minimoRasaNeta ? minimoRasaNeta.toFixed(2) : rasaNeta.toFixed(2));
  let resumen = {};
  resumen.datosRasa = {
    valor,
    diasDiferencia,
    tasaPoliza,
    rasaNeta,
    derechoEmision,
    superBancosValor,
    segCampValor,
    subTotal,
    valorIVA,
    resTotal,
    minimoRasa,
    minimoRasaNeta,
    resFinal: resTotal < minimoRasa ? minimoRasa : resTotal
  };
  return resumenFinanciero;
}
$("#frm_pagos_valor").setOnchange(async function (newV, oldV) {
  await CalculodeDeducibles();
  calcularRasa();
});
$("#frm_pagos_infraseguro").setOnchange(async function (newV, oldV) {
  await CalculodeDeducibles();
  calcularRasa();
});
$("#frm_combo_item_deducible").setOnchange(function (newV, oldV) {
  calcularValorDeducible();
});

function calcularValorDeducible() {
  let newV = $("#frm_combo_item_deducible").getValue();
  let item = $("#frm_combo_item_deducible")
    .find('select option[value="' + newV + '"]')
    .data("item");
  console.log(item);
  if (item && item.amount) {
    switch (item.deductibleTypeName) {
      case 'PORCENTAJE DEL VALOR DEL SINIESTRO':
        let valorSiniestro = parseFloat($("#frm_pagos_valor").getValue() || "0");
        item.amount = (valorSiniestro * (parseFloat(item.amount) / 100)).toFixed(2);
        break;
      case 'PORCENTAJE DEL VALOR ASEGURADO':
      case 'PORCENTAJE DEL EMBARQUE':
        let valorAsegurado = NumberSafe(caseData?.frm_item_seleccionado?.insuredValue);
        item.amount = (valorAsegurado * (parseFloat(item.amount) / 100)).toFixed(2);
        break;
    }
    $("#frm_pagos_deducible").setValue(item?.amount || "0");
    disableField("#frm_pagos_deducible", true);
  }
}
$("#frm_pagos_cobertura").setOnchange(function () {
  cargarDeducible();
  cargarTituloPagoGasto();
});
function cargarDeducible() {
  consultarDeduciblesEndoso().then(listaItem => {
    const combo = $("#frm_combo_valor_deducible").getControl();
    $(combo).empty();
    /*var pago = $("#frm_pagos_cobertura").getText(); //"TODO RIESGO";
    var coberturaEncontrada = window.coberturasDisponibles?.find(
      (c) => c.name == pago
    );
    var listaCobertura = coberturaEncontrada?.deductiblesList || [];
    var listaFinal = listaItem.concat(listaCobertura);*/
    var listaFinal = listaItem.filter(item => item.deductibleItems && item.deductibleItems.length > 0);
    if (listaFinal.length === 0) {
      $(combo).append('<option value="">-- Ninguno --</option>');
      // Dejamos seleccionada por defecto la opción "-- ninguno --"
      $("#frm_combo_valor_deducible").setValue("");
    } else {
      // Si hay datos, llenar normalmente
      llenarComboArray({
        list: listaFinal,
        comboId: "frm_combo_valor_deducible",
        mapeo: {
          value: "endorsementDeductibleId",
          textFunction: (item) => {
            let desc = item.description || "";
            let hasta = "sea mayor";
            return desc.indexOf(hasta) !== -1 ? desc.substring(0, desc.indexOf(hasta) + hasta.length) : desc;
          },
        },
        emptyOptionText: "Sin deducible",
      });
      if ($("#frm_chkCoberturas_tipoDeducible").getValue()) {
        $("#frm_combo_valor_deducible").setValue($("#frm_chkCoberturas_tipoDeducible").getValue());
        cargarItemdeducible();
      }
    }
  });
}

function cargarItemdeducible() {
  let newV = $("#frm_combo_valor_deducible").getValue();
  let item = $("#frm_combo_valor_deducible")
    .find('select option[value="' + newV + '"]')
    .data("item");
  const combo = $("#frm_combo_item_deducible").getControl();

  var lista = item?.deductibleItems || [];
  console.log(item);
  if (lista.length === 0) {
    $(combo).append('<option value="">-- Ninguno --</option>');
    // Dejamos seleccionada por defecto la opción "-- ninguno --"
    $("#frm_combo_valor_deducible").setValue("");
    $("#frm_pagos_deducible").setValue("");
  } else {
    llenarComboArray({
      list: lista,
      comboId: "frm_combo_item_deducible",
      mapeo: {
        value: "endorsementDeductibleTypeId",
        text: "deductibleTypeName",
      },
    });
    $("#frm_pagos_deducible").setValue("");
    if ($("#frm_chkCoberturas_paraDeducible").getValue()) {
      $("#frm_combo_item_deducible").setValue($("#frm_chkCoberturas_paraDeducible").getValue());
      calcularValorDeducible();
    }
  }

  /*consultarDeduciblesEndoso().then(listaItem => {

    var pago = $("#frm_pagos_cobertura").getText(); //"TODO RIESGO";
    var coberturaEncontrada = window.coberturasDisponibles?.find(
      (c) => c.name == pago
    );
    var idcobertura = $("#frm_combo_valor_deducible").getValue();

    var listaCobertura = coberturaEncontrada?.deductiblesList || [];
    var listaFinal = listaItem.concat(listaCobertura);

    var itemEncontrada = listaFinal?.find(
      (c) => c.endorsementDeductibleId == idcobertura
    );

    var lista = itemEncontrada?.deductibleItems || [];
    
  });*/

}
function buscarClienteBeneficiario() {

  // Inicializar contador si viene vacío
  if (!$("#frm_contador_cliente_noexiste_control").getValue()) {
    $("#frm_contador_cliente_noexiste_control").setValue("0");
  }
  let id = $("#frm_pagos_beneficiario_identificacion").getValue().trim();

  if (id === "") {
    return;
  }

  showLoader(true);

  getAsyncDatos({
    url: "/sysworkflow/es/3zurich/beesmartec/services/claims/portal/includes/global/externo-services/business.php",
    method: "POST",
    body: {
      num_documento: id,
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

        // Obtener el contador actual del campo oculto
        let contador = parseInt($("#frm_contador_cliente_noexiste_control").getValue() || "0", 10);

        // Incrementarlo
        contador++;

        // Guardarlo nuevamente en el campo oculto
        $("#frm_contador_cliente_noexiste_control").setValue(contador);

        console.log("Cantidad de clientes no encontrados:", contador);

        showAlert({
          type: "info",
          message: "No hemos podido encontrar al cliente con la identificación proporcionada.",
        });

        console.error("No se encontraron datos para el cliente.");
      }

      $("#frm_pagos_beneficiario").setValue(
        datos?.name || datos?.surname
          ? datos.name + " " + datos.surname
          : ""
      );

      $("#frm_pagos_beneficiario_id").setValue(
        datos?.entityId || ""
      );

      if (datos?.haveTransfer) {
        $('#frm_pagos_tipo_pago .radio:has([value="TRANSFERENCIA_AUTOMATICA"])').show();
      } else {
        $("#frm_pagos_tipo_pago").setValue("");
        $('#frm_pagos_tipo_pago .radio:has([value="TRANSFERENCIA_AUTOMATICA"])').hide();
      }

      showLoader(false);
    })
    .catch((error) => {
      console.error("Error al obtener los datos del cliente:", error);
      showLoader(false);
    });
}

$("#frm_pagos_beneficiario_identificacion").setOnchange(function (
  fieldID,
  newValue,
  oldValue
) {
  buscarClienteBeneficiario();
});

$("#frm_pagos_beneficiario_id").setOnchange(function () {
  let idValue = $("#frm_pagos_beneficiario_id").getValue();
  cargarFacturasDelCaso?.(idValue, 1, 30, true);
});

["#frm_fil_fecha_inicio", "#frm_fil_fecha_fin", "#frm_fil_estado", "#frm_fil_num_factura", "#frm_fil_num_autorizacion"].forEach(selector => {
  $(selector).setOnchange(function () {
    let idValue = $("#frm_pagos_beneficiario_id").getValue();
    cargarFacturasDelCaso?.(idValue, 1, 30, true);
  });
});

setControlListener(["frm_pagos_valor", "frm_pagos_deducible"], "input", function (e) {
  //Decimal maximo dos decimales
  e.target.value = e.target.value.replace(/[^0-9.]/g, ""); // Eliminar caracteres no numéricos ni puntos
  const parts = e.target.value.split(".");
  if (parts.length > 2) {
    e.target.value = parts[0] + "." + parts[1]; // Mantener solo el primer punto
  }
  if (parts[1] && parts[1].length > 2) {
    e.target.value = parts[0] + "." + parts[1].substring(0, 2); // Limitar a dos decimales
  }

});
setControlListener("frm_pagos_depreciacion", "focusout", function (e) {
  $("#frm_pagos_depreciacion").setValue(
    parseFloat(e.target.value || "0").toFixed(2)
  );
});
setControlListener("frm_pagos_infraseguro", "focusout", function (e) {
  $("#frm_pagos_infraseguro").setValue(
    parseFloat(e.target.value || "0").toFixed(2)
  );

});

$("#frm_pagos_tipo").setOnchange(function (fieldID, newValue, oldValue) {
  validarInfraDepre();
});
validarInfraDepre();

function validarInfraDepre() {
  toggleVisibility(
    ["#frm_pagos_depreciacion", "#frm_pagos_infraseguro"],
    $("#frm_pagos_tipo").getValue() === "LIQUIDACION" &&
    window.tipoMovimiento === "PAGO_DE_INDEMNIZACIONES"
  );
}

function cargarDatosPagoGasto(data) {
  window.currentEditData = data;
  let tipoMov = Object.keys(data).includes("es_exgracia") ? "PAGO_DE_INDEMNIZACIONES" : "GASTO";
  let comentario = data.comentario_aprobador || "N/A";

  // Verificar si ya existe el div
  let $existing = $("#msj-aprobador-edit");
  let mensajeAprovadorDiv;

  if ($existing.length === 0) {
    // Crear el div si no existe
    mensajeAprovadorDiv = $(`
        <div id="msj-aprobador-edit" 
            style="border-radius: 5px; padding: 20px; background-color: rgb(223, 249, 223);
            border-left: 6px solid #24910b; margin-bottom: 15px; 
            font-family: Arial, sans-serif; color: #2167AE;">
            ${comentario}
        </div>
    `);
  } else {
    // Actualizar el texto si ya existe
    $existing.text(comentario);
    mensajeAprovadorDiv = $existing;
  }

  // Insertar al inicio del subform
  $("#80616088868dd55b5c4fd38041474588").prepend(mensajeAprovadorDiv);

  resetFormPagosGastos?.();
  cargarCasosParaPagosGastos(tipoMov, true);
  let deducibleDatos = getJsonValue(data.datos_deducibles || "{}");
  let idDeducible = deducibleDatos.id_deducible || "";
  let idItem = deducibleDatos.id_item || "";
  let valueDeducible = deducibleDatos.value_deducibles || 0;
  let mapDataToForm = {
    "#frm_pagos_tipo_pago": data.tipo_pago || "",
    "#frm_pagos_beneficiario_identificacion": data.identificacion || "",
    "#frm_pagos_beneficiario": data.beneficiario || "",
    "#frm_pagos_cobertura": data.cobertura_nombre || "",
    "#frm_pagos_valor": data.valor_op || "",
    "#frm_pagos_concepto": data.concepto || "",
    "#frm_pagos_tipo": data.tipo || "",
    "#frm_pagos_esPagoExterior": data.es_exterior || "",
    "#frm_pagos_generaExclusion": data.genera_exclusion || "",
    "#frm_pagos_generaRasa": data.genera_rasa || "",
    "#frm_pagos_descontarRasa": data.descontar_rasa || "",
    "#frm_pagos_esPagoExgracia": data.es_exgracia || "",
    "#frm_pagos_generaND": data.genera_nd || "",
    "#frm_combo_valor_deducible": idDeducible || "",
    "#frm_combo_item_deducible": idItem || "",
    "#frm_pagos_depreciacion": data.depreciacion || "",
    "#frm_pagos_infraseguro": data.infraseguro || "",
    "#frm_pagos_valorRasa": data.valor_rasa || "",
    "#frm_pagos_deducible": valueDeducible || "0",
  };
  for (let key in mapDataToForm) {
    $(key).setValue(mapDataToForm[key]);
  }
  facturaSeleccionada = getJsonValue(data.factura || "");
}

let facturaSeleccionada = null;

async function cargarFacturasDelCaso(idEntity, page = 1, size = 30, forceRecreate = false) {
  console.log("Cargando facturas para entidad:", idEntity);
  //idEntity = "12010152159856"; // Para pruebas, eliminar en producción
  const fecha_inicio = $("#frm_fil_fecha_inicio").getValue() || null;
  const fecha_fin = $("#frm_fil_fecha_fin").getValue() || null;
  const estado = $("#frm_fil_estado").getValue() || null;
  const num_factura = $("#frm_fil_num_factura").getValue() || null;
  const num_autorizacion = $("#frm_fil_num_autorizacion").getValue() || null;
  const options = {
    "sourceSystem": "PFP",
    "page": page - 1,
    "size": size,
  };
  [fecha_inicio, fecha_fin, estado, num_factura, num_autorizacion].forEach((param, index) => {
    if (param) {
      const keys = ["startDate", "endDate", "stateId", "invoiceNumber", "authorizationNumber"];
      options[keys[index]] = param;
    }
  });
  console.log("Opciones para la solicitud de facturas:", options);
  showLoader(true);
  let dataEjemplo = await getAsyncDatos({
    url: "/sysworkflow/es/3zurich/beesmartec/services/claims/portal/includes/global/externo-services/business.php",
    method: "POST",
    body: {
      entityId: idEntity, // Parámetro enviado al archivo PHP
      opcion: "listarFacturas",
      options: JSON.stringify(options),
    },
    type: "form",
  });
  lista = dataEjemplo.content || [];
  llenarGridArray({
    list: lista,
    gridId: "grd_pagos_facturas",
    mapeo: [
      {
        field: "issueDate",
      },
      {
        field: "number",
      },
      {
        field: "authorizationNumber",
      },
      {
        field: "subtotal",
      },
      {
        field: "taxValue",
      },
      {
        field: "total",
      },
    ],
  });
  makeGridSelectionable("grd_pagos_facturas", lista);
  $("#grd_pagos_facturas").on("row-selected", function (e, data) {
    let item = data.item;
    facturaSeleccionada = item;
    $("#frm_pagos_valor").setValue(item.total || "0");
    let $html = generarHtmlFactura(item);
    showModal({
      title: "Detalles de la Factura",
      content: $html,
      okButtonText: "Cerrar",
      cancelButtonText: "",
      okIcon: "fa fa-check",
      cancelIcon: "",
    });
  });
  showLoader(false);
  let paginadorId = "paginadorFacturas";
  crearPaginador({
    totalElements: dataEjemplo.totalElements,
    pageSize: size,
    id: paginadorId,
    forceRecreate: forceRecreate,
  });
  $("#" + paginadorId)
    .off("change")
    .on("change", async function (e, data) {
      showLoader(true);
      await cargarFacturasDelCaso(idEntity, data.page, data.size, false);
      showLoader(false);
    });
}

function generarHtmlFactura(array) {
  const map = {
    "Detalles Factura": {
      "Fecha Emisión": "issueDate",
      "Valido Hasta": "expirationDate",
      "Fecha Recepción": "receptionDate",
      "Fecha Pago": "paymentDate",
      Descripción: "description",
      Conceptos: (df) => {
        let concepto = getValueByPath(df, "concepts") || [];
        return concepto.map((c) => `${c.description}: ${c.valor}`).join("\n");
      }
    },
  };
  const container = document.createElement("div");
  container.classList.add("modal-grid");
  container.style.display = "grid";
  container.style.gridTemplateColumns = "1fr 1fr"; // Dos columnas de igual ancho
  container.style.gap = "15px"; // Espacio entre filas y columnas
  container.style.padding = "10px 10%";
  container.style.marginBottom = "20px";
  container.style.columnGap = "20%";

  for (const [seccion, datos] of Object.entries(map)) {
    // Agregar el título de la sección centrado
    const sectionTitle = document.createElement("h3");
    sectionTitle.textContent = seccion;
    sectionTitle.classList.add("modal-section-title");
    sectionTitle.style.gridColumn = "1 / -1"; // Ocupa ambas columnas
    sectionTitle.style.textAlign = "center";
    sectionTitle.style.fontSize = "19px";
    sectionTitle.style.color = "#04226a";
    sectionTitle.style.margin = "10px 0 5px 0";
    sectionTitle.style.borderBottom = "1px solid #ccc";
    sectionTitle.style.paddingBottom = "5px";
    sectionTitle.style.marginBottom = "20px";
    container.appendChild(sectionTitle);

    // Iterar sobre los títulos dentro de la sección
    for (const [titulo, index] of Object.entries(datos)) {
      const item = document.createElement("div");
      item.classList.add("modal-item");
      item.style.display = "grid";
      item.style.gridTemplateRows = "repeat(2, 1fr)";
      item.style.gap = "0";
      if (['Conceptos'].includes(titulo)) {
        item.style.gridColumn = "1 / -1"; // Ocupa ambas columnas
      }

      const titleElement = document.createElement("h4");
      titleElement.textContent = `${titulo}:`;
      titleElement.style.color = "#2167AE";
      titleElement.style.margin = "0";
      titleElement.style.fontSize = "15px";
      titleElement.style.fontWeight = "bold";
      let value = "-";
      if (typeof index === "function") {
        value = index(array);
      } else {
        value = getValueByPath(array, index, "-");
      }
      const valueElement = document.createElement("p");
      valueElement.textContent = value;
      valueElement.style.margin = "0";
      valueElement.style.fontSize = "14px";
      valueElement.style.color = "#2167AE";

      item.appendChild(titleElement);
      item.appendChild(valueElement);
      container.appendChild(item);
    }
  }

  return container.outerHTML;
}

function resetFormPagosGastos() {
  facturaSeleccionada = null;
  window.tipoMovimiento = "GASTO";
  let inputs = [
    "#frm_pagos_tipo_pago",
    "#frm_pagos_beneficiario_identificacion",
    "#frm_pagos_beneficiario",
    "#frm_pagos_cobertura",
    "#frm_pagos_valor",
    "#frm_pagos_concepto",
    "#frm_pagos_deducible",
    "#frm_pagos_deducible",
    "#frm_pagos_tipo",
    "#frm_pagos_esPagoExterior",
    "#frm_pagos_generaExclusion",
    "#frm_pagos_generaRasa",
    "#frm_pagos_descontarRasa",
    "#frm_pagos_esPagoExgracia",
    "#frm_pagos_generaND",
    "#frm_combo_valor_deducible",
    "#frm_combo_item_deducible",
    "#frm_pagos_depreciacion",
    "#frm_pagos_infraseguro",
    "#frm_pagos_valorRasa",
    "#frm_pagos_beneficiario_id",
    "#frm_fil_num_autorizacion",
    "#frm_fil_num_factura", "#frm_fil_estado", "#frm_fil_fecha_fin", "#frm_fil_fecha_inicio"
  ];
  for (let input of inputs) {
    $(input).setValue("");
    if (input == "#frm_fil_fecha_inicio") {
      //COlocar 1 dia del mes actual
      let today = new Date();
      let firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      $(input).setValue(firstDay.toISOString().substring(0, 10));
    }
    if (input == "#frm_fil_fecha_fin") {
      //Colocar ultimo dia del mes actual
      let today = new Date();
      let lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      $(input).setValue(lastDay.toISOString().substring(0, 10));
    }
    if (input == "#frm_fil_estado") {
      $(input).setValue("160");//Emitido
    }
  }
  $("#frm_pagos_descontarRasa").setValue("NO");
  disableField("#frm_pagos_descontarRasa", true);

}

$("#btnAgregarPG")
  .find("button")
  .on("click", function () {
    if (window.currentEditData == null) {
      guardarPagoGasto();
    } else {
      editarPagoGasto();
    }
  });

$("#btnCancelarPG")
  .find("button")
  .on("click", function () {
    toggleLabelsWithForms("#subPagoIndemnizaciones", false);
    toggleValidationForm(false, "43445175768dd5b53b8a5d3038637548");
    toggleValidationForm(false, "80616088868dd55b5c4fd38041474588");
  });

function validarPagosDatosAdministrativos() {
  toggleVisibility(
    ["#frm_pagos_valorRasa", "#pnlResumenRasa"],
    $("#frm_pagos_generaRasa").getValue() === "SI"
  );
  if ($("#frm_pagos_generaRasa").getValue() == "NO") {
    $("#frm_pagos_descontarRasa").setValue("NO");
    $("#frm_pagos_valorRasa").setValue("");
  }
  disableField("#frm_pagos_descontarRasa", $("#frm_pagos_generaRasa").getValue() != "SI");
  calcularRasa();
}

validarPagosDatosAdministrativos();

$("#frm_pagos_generaRasa").setOnchange(function (fieldID, newValue, oldValue) {
  validarPagosDatosAdministrativos();
});

/*["#frm_pagos_infraseguro", "#frm_pagos_depreciacion", "#frm_pagos_deducible"].forEach(function (selector) {
  $(selector).setOnchange(function (fieldID, newValue, oldValue) {
    calcularRasa();
  });
});*/
function cargarTituloPagoGasto() {
  let reserva = $("#frm_pagos_cobertura").getValue();
  let tituloElement = $("#labelPagoIndemnizaciones span span span");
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

function getValuesDeducible() {
  return {
    id_deducible: "", //$("#frm_combo_valor_deducible").getValue() || "",
    id_item: "",//$("#frm_combo_item_deducible").getValue() || "",
    value_deducible: $("#frm_pagos_deducible").getValue() || "0",
  };
}

function cargarPartesInvolucradasCombo() {
  let gridData = getObjectValueGrid("grid_partes_involucradas");
  let gridBeneficiarios = getObjectValueGrid("grid_beneficiarios_involucrados");
  gridData = gridData.concat(gridBeneficiarios);
  gridData = gridData.filter((item) => (item.tercero_tipo || "BENEFICIARIO") !== "ANALISTAS");
  gridData = gridData.map((item) => {
    return {
      tercero_identificacion: item.tercero_identificacion || item.beneficiario_identificacion || "",
      tercero_nombre: (item.tercero_tipo || "BENEFICIARIO") + " - " + (item.tercero_nombre || item.beneficiario_nombre || ""),
    };
  });
  let poliza = caseData?.frm_poliza_seleccionada;
  if (poliza) {
    gridData.push({
      tercero_identificacion: poliza.insuredsIdentification || "",
      tercero_nombre: "ASEGURADO - " + (poliza.insuredsName || ""),
    }, {
      tercero_identificacion: poliza.contractorIdentification || "",
      tercero_nombre: "CONTRATANTE - " + (poliza.contractorName || ""),
    });
    if (poliza.beneficiaries) {
      poliza.beneficiaries.forEach(benef => {
        gridData.push({
          tercero_identificacion: benef.identification || "",
          tercero_nombre: "BENEFICIARIO POLIZA - " + (benef.fullName || ""),
        });
      });
    }
  }
  if (caseData?.ramo_bpm == "life") {
    let asegurado = caseData?.tri_asegurado_nombre;
    if (asegurado) {
      gridData.push({
        tercero_identificacion: caseData?.frm_aseguradoNumeroDocumento || "",
        tercero_nombre: "ASEGURADO - " + asegurado,
      });
    }
  }
  gridData = gridData.filter((item) => item.tercero_identificacion && item.tercero_nombre);
  llenarComboArray({
    list: gridData,
    comboId: "frm_pagos_terceros",
    mapeo: {
      value: "tercero_identificacion",
      text: "tercero_nombre",
    },
  });
}

$("#frm_pagos_terceros").setOnchange(function (newV, oldV) {
  console.log("NUevo valor seleccionado en frm_pagos_terceros:", newV);
  if (newV) {
    $("#frm_pagos_beneficiario_identificacion").setValue(newV);
  } else {
    $("#frm_pagos_beneficiario_identificacion").setValue("");
    $("#frm_pagos_beneficiario").setValue("");
  }
});

async function consultarDeduciblesEndoso() {
  showLoader(true);
  let respuesta = await getAsyncDatos({
    body: {
      opcion: "consultarDeducibles",
      endosoId: caseData?.frm_item_seleccionado?.endorsementId || "",
    },
    method: "POST",
  });
  showLoader(false);

  if (respuesta) {
    return respuesta;
  }
}



$("#frm_combo_valor_deducible2").setOnchange(async function () {
  await CalculodeDeducibles();
});

async function CalculodeDeducibles() {
  let idValue = $("#frm_combo_valor_deducible2").getValue();
  let valorAEnviar = NumberSafe($("#frm_pagos_valor").getValue()) - NumberSafe($("#frm_pagos_infraseguro").getValue());//Mandar a calcular sobre el valor del pago menos el infraseguro

  if (idValue == "SI") {
    toggleVisibility(["#frm_pagos_deducible"], true);
    let resumenFinanciero = await getAsyncDatos({
      url: "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php",
      method: "GET",
      params: {
        action: "getResumenByCaso",
        case_number: caseData?.APP_NUMBER,
        cobertura: $("#frm_pagos_cobertura").getValue(),
        valor_op: valorAEnviar,
        deducible: -1
      }
    });
    let resumenDeducible = resumenFinanciero?.data?.datos?.resumenDeducible;

    $("#frm_deducible_total_control").setValue(resumenDeducible.toFixed(2));
    $("#frm_pagos_deducible").setValue(resumenDeducible.toFixed(2));

  } else {
    toggleVisibility(["#frm_pagos_deducible"], false);
    $("#frm_pagos_deducible").setValue(0);
  }
  return;
  let coberturaName = $("#frm_pagos_cobertura").getText();
  let isRc = coberturaName.toUpperCase() == "RESPONSABILIDAD CIVIL";

  let clavePA = isRc ? 'frm_chkCoberturas_dedPARC' : 'frm_chkCoberturas_dedPA';
  let clavePS = isRc ? 'frm_chkCoberturas_dedPSRC' : 'frm_chkCoberturas_dedPS';
  let clavePM = isRc ? 'frm_chkCoberturas_dedMinRC' : 'frm_chkCoberturas_dedMin';

  //let idValue = $("#frm_combo_valor_deducible2").getValue();
  let pVA = $("#" + clavePA).getValue();
  let pVS = $("#" + clavePS).getValue();
  let minimo = $("#" + clavePM).getValue();
  let valorSini = $("#frm_pagos_valor").getValue();
  let valorAse = (caseData?.frm_item_seleccionado?.insuredValue) ?? 0;
  let valVA = (pVA * valorAse) / 100;
  let valTotal = (pVS * valorSini) / 100;

  let deducibleFinal = Math.max(valVA, valTotal, minimo);
  console.log("Entro " + deducibleFinal.toFixed(2));
  $("#frm_deducible_total_control").setValue(deducibleFinal.toFixed(2));
  $("#frm_pagos_deducible").setValue(deducibleFinal.toFixed(2));

  if (idValue == "SI") {
    toggleVisibility(["#frm_pagos_deducible"], true);
  } else {
    toggleVisibility(["#frm_pagos_deducible"], false);
    $("#frm_pagos_deducible").setValue(0);
  }
}


$("#frm_pagos_deducible").setOnchange(async function () {
  await calcularRasa();
});
$("#frm_fecha_tentativa_pago").setOnchange(function () {

  if (bloqueandoCambio) return;

  if (ignorarPrimerCambio) {
    ignorarPrimerCambio = false;
    return;
  }

  let valorReal = $("#frm_fecha_tentativa_pago").getValue();

  if (!valorReal) return;

  // Solo comparar la fecha
  let fechaSeleccionada = new Date(valorReal.replace(" ", "T"));
  fechaSeleccionada.setHours(0, 0, 0, 0);

  let hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  if (fechaSeleccionada < hoy) {

    bloqueandoCambio = true;

    showAlert({
      type: "warning",
      message: "No puedes seleccionar una fecha anterior a la de hoy."
    });

    let ahora = new Date();

    let año = ahora.getFullYear();
    let mes = String(ahora.getMonth() + 1).padStart(2, '0');
    let dia = String(ahora.getDate()).padStart(2, '0');
    let horas = String(ahora.getHours()).padStart(2, '0');
    let minutos = String(ahora.getMinutes()).padStart(2, '0');

    let fechaActual = `${año}-${mes}-${dia} ${horas}:${minutos}`;

    setTimeout(function () {
      $("#frm_fecha_tentativa_pago").setValue(fechaActual);
      bloqueandoCambio = false;
    }, 300);
  }

});