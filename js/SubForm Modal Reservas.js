toggleWithRow("#72338729268d6be90ca0716048090547");
toggleValidationForm(false, "72338729268d6be90ca0716048090547");
const estadosReapertura = ["LIQUIDADO", "CERRADO ADMINISTRATIVO"];
function resetFormReservas() {
  $("#tri_reservas_motivo").setValue("");
  $("#tri_reservas_tipo").setValue("");
  $("#tri_reservas_cobertura").setValue("");
  $("#tri_reservas_subreclamo").setValue("");
  $("#tri_reservas_valor").setValue("");
  $("#tri_reservas_comentario").setValue("");
}

function cargarCasosParaReserva() {

  let siniestros = getObjectValueGrid("grd_casos_siniestro");
  let estados = ["PENDIENTE", "LIQUIDADO", "REAPERTURADO", "CERRADO ADMINISTRATIVO"];
  siniestros = siniestros.filter(
    (s) =>
      s["grd_casos_estado"] && estados.includes(s["grd_casos_estado"].trim())
  );
  if (siniestros.length == 1) {
    $("#tri_reservas_cobertura").setValue(siniestros[0]["id_subreclamo"]);
  }

  llenarComboArray({
    list: siniestros,
    comboId: "tri_reservas_cobertura",
    mapeo: {
      value: "id_subreclamo",
      text: "grd_casos_cobertura_label",
    },
  });
  if (siniestros.length == 1) {
    $("#tri_reservas_cobertura").setValue(siniestros[0]["id_subreclamo"]);
  }


  const cartaAprobada = $("#frm_accion_aprobacion_carta").getValue();
  if (cartaAprobada === "APROBAR") {
    const subreclamo = $("#form\\[tri_reservas_subreclamo\\]");
    const tipo = $("#form\\[tri_reservas_tipo\\]");

    // Evento change
    subreclamo.on("change", function () {

      const valorSeleccionado = subreclamo.val();

      // Mostrar todas las opciones primero
      tipo.find("option").show();

      if (valorSeleccionado === "INDEMNIZACION" || valorSeleccionado === "GASTOS") {

        tipo.val("TI-02").trigger("change");
        tipo.find('option[value="TI-01"]').hide();

      } else if (valorSeleccionado === "SALVAMENTO" || valorSeleccionado === "SUBROGACION") {

        tipo.val("TI-01").trigger("change");
        tipo.find('option[value="TI-02"]').hide();

      }


    });
  }
}

function cargarCasosParaReservaCarta() {

  // Desbloquear campos
  const campos = [
    "tri_reservas_cobertura",
    "tri_reservas_tipo",
    "tri_reservas_subreclamo",
    "tri_reservas_valor",
    "tri_reservas_motivo",
    "tri_reservas_comentario"
  ];

  campos.forEach((campo) => {
    $("#form\\[" + campo + "\\]")
      .prop("disabled", false)
      .removeAttr("disabled")
      .css("pointer-events", "auto")
      .show();
  });
  let siniestros = getObjectValueGrid("grd_casos_siniestro");
  if (siniestros.length == 1) {
    $("#tri_reservas_cobertura").setValue(siniestros[0]["id_subreclamo"]);
  }
  llenarComboArray({
    list: siniestros.filter(
      (s) =>
        s["grd_casos_estado"] && s["grd_casos_estado"].trim() === "PENDIENTE"
    ),
    comboId: "tri_reservas_cobertura",
    mapeo: {
      value: "id_subreclamo",
      text: "grd_casos_cobertura_label",
    },
  });

  // Combos
  const subreclamo = $("#form\\[tri_reservas_subreclamo\\]");
  const tipo = $("#form\\[tri_reservas_tipo\\]");

  // Evento change
  subreclamo.on("change", function () {

    const valorSeleccionado = subreclamo.val();

    if (valorSeleccionado === "INDEMNIZACION" || valorSeleccionado === "GASTOS") {
      tipo.val("TI-02").trigger("change");
    }
    if (valorSeleccionado === "SALVAMENTO" || valorSeleccionado === "SUBROGACION") {
      tipo.val("TI-01").trigger("change");
    }
  });
}

function cargarTituloReservaModal() {
  let reserva = $("#tri_reservas_cobertura").getValue();
  if (!reserva || reserva.trim() === "") {
    let oldTitulo = $("#modalTitle").html().split("<br>")[0];
    $("#modalTitle").html(oldTitulo);
    return;
  }
  let siniestro = findInGrid({
    gridId: "grd_casos_siniestro",
    fieldId: "id_subreclamo",
    valueToFind: reserva,
  });
  if (!siniestro) {
    let oldTitulo = $("#modalTitle").html().split("<br>")[0];
    $("#modalTitle").html(oldTitulo);
    return;
  }
  siniestro = siniestro.data;
  setTimeout(() => {
    let newTitulo = `<div style="margin-top: 10px;"><b>Caso: </b>${siniestro.grd_casos_numero} - <b>Cobertura: </b>${siniestro.grd_casos_cobertura_label} - <b>Clase: </b>${siniestro.grd_casos_clase_label} - <b>Tipo: </b>${siniestro.grd_casos_tipo_label} - <b>Tipo de daño: </b>${siniestro.tipo_danio}</div>`;
    let oldTitulo = $("#modalTitle").html().split("<br>")[0];
    $("#modalTitle").html(oldTitulo + "<br>" + newTitulo);
  }, 500);

}

async function getEstadoFinancieroCaso(caso) {
  let estado = "PENDIENTE";
  let siniestros = getObjectValueGrid("grd_casos_siniestro");
  estado = siniestros.find((s) => s["id_subreclamo"] === caso)?.["grd_casos_estado"] || estado;
  if (!caso || caso.trim() === "") {
    return estado;
  }
  switch (estado) {
    case 'PENDIENTE':
      let estadosFinancieros = await getEstadosFinancieros();
      if (!estadosFinancieros) {
        break;
      }
      let financierto = estadosFinancieros[caso];
      if (!financierto) {
        break;
      }
      estado = financierto.estado || "PENDIENTE";
      break;
    case 'CERRADO ADMINISTRATIVO':
    case 'CIERRE ADMINISTRATIVO':
    case 'LIQUIDADO':
      let separatedData = await getSeparatedData();
      let reservas = NumberSafe(separatedData?.totales?.RINDEMNIZACION) + NumberSafe(separatedData?.totales?.RGASTOS);
      if (reservas > 0) {
        estado = "REAPERTURADO";
      }
      break;
  }

  return estado;
}
$("#tri_reservas_cobertura").setOnchange(function (
  fieldID,
  newValue,
  oldValue
) {
  cargarTituloReservaModal();
});

function cargarDatosReserva(data) {
  window.currentEditData = data;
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
  $("#72338729268d6be90ca0716048090547").prepend(mensajeAprovadorDiv);
  resetFormReservas();
  cargarCasosParaReserva();
  $("#tri_reservas_motivo").setText(data.concepto || "");

  $("#tri_reservas_tipo").setText(data.tipo || "");
  $("#tri_reservas_cobertura").setValue(data.cobertura_codigo || "");
  $("#tri_reservas_subreclamo").setValueAsync(
    data.tipo_movimiento || "",
    function () {
      $("#tri_reservas_motivo").setText(data.concepto || "");
    }
  );
  $("#tri_reservas_valor").setValue(data.valor || "");
  $("#tri_reservas_comentario").setValue(data.comentario_generador || "");

  showModal({
    title: "Editar Reserva",
    content: "72338729268d6be90ca0716048090547",
    okButtonText: "Actualizar Reserva",
    cancelButtonText: "Cancelar",
    okIcon: "far fa-check-circle",
    cancelIcon: "far fa-times-circle",
  }).then((result) => {
    if (result.confirmed) {
      setTimeout(() => {
        actualizarReserva?.(result.datos);
      }, 500);
    }
  });
}

$("#tri_reservas_tipo").setOnchange(async function (newV, oldV) {
  let estadoFinanciero = await getEstadoFinancieroCaso($("#tri_reservas_cobertura").getValue());
  if (estadosReapertura.includes(estadoFinanciero) && newV !== 'TI-01') {
    showAlert({
      message:
        "El unico movimiento permitido para casos con estado " + estadoFinanciero + " son \nINCREMENTOS DE INDEMNIZACION.",
      type: "warning",
    });
    $("#tri_reservas_tipo").setValue('TI-01');
  }
});

$("#tri_reservas_subreclamo").setOnchange(async function (newV, oldV) {
  let estadoFinanciero = await getEstadoFinancieroCaso($("#tri_reservas_cobertura").getValue());
  if (estadosReapertura.includes(estadoFinanciero) && newV !== 'INDEMNIZACION') {
    showAlert({
      message:
        "El unico movimiento permitido para casos con estado " + estadoFinanciero + " son INCREMENTOS DE INDEMNIZACION.",
      type: "warning",
    });
    $("#tri_reservas_subreclamo").setValue('INDEMNIZACION');
  }
});


$("#tri_reservas_motivo").setOnchange(async function (newV, oldV) {
  let estadoFinanciero = await getEstadoFinancieroCaso($("#tri_reservas_cobertura").getValue());
  if (estadosReapertura.includes(estadoFinanciero) && newV !== 'MO-12') {
    showAlert({
      message:
        "El motivo permitido para casos con estado " + estadoFinanciero + " es \nREAPERTURA DE SINIESTRO.",
      type: "warning",
    });
    $("#tri_reservas_motivo").setValue('MO-12');
  }
  if (!estadosReapertura.includes(estadoFinanciero) && newV == 'MO-12') {
    showAlert({
      message:
        "El motivo REAPERTURA DE SINIESTRO solo es permitido para casos con estado: \n" + estadosReapertura.join(", ") + ".",
      type: "warning",
    });
    $("#tri_reservas_motivo").setValue('');
    $("#tri_reservas_motivo").find('option[value="MO-12"]').hide();
  }
});

async function openModalReserva() {
  $("#msj-aprobador-edit").remove();
  resetFormReservas?.();
  cargarCasosParaReserva?.();
  if (await hayMovimientosPendientes?.()) return;
  if (!isAllDocumentsAccepted() && taskData?.element_id == "node_1027") {
    showAlert({
      type: "warning",
      message: "No se pueden crear reservas mientras existan documentos pendientes de aceptación. Por favor, revise la sección de documentos relacionados y acepte o rechace los documentos pendientes.",
    });
    return;
  }
  let isReservaEnviada = false;
  showModal({
    title: "Administrar Reservas",
    content: "72338729268d6be90ca0716048090547",
    okButtonText: "Crear Reserva",
    cancelButtonText: "Cancelar",
    okIcon: "far fa-check-circle",
    cancelIcon: "far fa-times-circle",
  }).then((result) => {
    if (result.confirmed && !isReservaEnviada) {
      isReservaEnviada = true;// Evitar que se envíe más de una vez
      setTimeout(() => {
        guardarReserva?.(result.datos);
      }, 500);
    }
  });
}