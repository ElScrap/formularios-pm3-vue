//
let titulosDefecto = {
  "Detalle Transacción": {
    "Fecha Elaboración": (array, movi) => {
      let date = getValueByPath(array, "fecha");
      return formatDate(date || "-");
    },
    Transacción: (array, movi) => {
      return "RESERVA " + getValueByPath(array, "tipo_movimiento");
    },
    Tipo: "tipo",
    "Valor Transacción": "valor",
    "Incurrido Subreclamo": (array, movi) => {
      let inc = NumberSafe(getValueByPath(array, "incurrido") || 0);
      return inc.toFixed(2);
    },
    "Incurrido Gran Total": () => {
      return $("#gran-incurrido-total").text() || "0";
    },
    "Usuario Creación": "usuario_generador",

    "Comentario Usuario Elaborador": "comentario_generador",
  },
  "Detalle Aprobación": {
    Aprobador: "usuario_aprobador",
    "Fecha Aprobación": (array, movi) => {
      let date = getValueByPath(array, "fecha_aprobacion");
      if (date == "0000-00-00 00:00:00" || date == "NULL" || !date) return "-";
      return formatDate(date || "-");
    },
    "Tipo Aprobación": "tipo_aprobacion",
    "Estatus Integracion": (array, movi) => {
      let value = getValueByPath(array, "integracion") || "No definido";
      if (value.toLowerCase() == "integrado") {
        return `<i class="fas fa-check-circle" style="color: green; margin-right: 5px;"></i> ${value}`;
      } else if (value.toLowerCase() == "no integrado") {
        return `<i class="fas fa-times-circle" style="color: red; margin-right: 5px;"></i> ${value}`;
      } else if (value.toLowerCase() == "pendiente") {
        return `<i class="fas fa-hourglass-half" style="color: orange; margin-right: 5px;"></i> ${value}`;
      } else {
        return value;
      }
    },
    "Estado Core": "estado",
    "Comentario Aprobador": "comentario_aprobador",
  },
};
let titulosIndemnizacion = {
  ...titulosDefecto,
  ["Detalle Transacción"]: {
    ...titulosDefecto["Detalle Transacción"],
    Transacción: () => "Pago (Indemnización)",
    Tipo: (array, movi) => {
      return array.tipo || "No definido";
    },
    "Valor Transacción": "valor_op",
    "Forma de Pago": "tipo_pago",
    Sucursal: "sucursal",
    "Usuario Creación": "usuario_generador",
    "Comentario Usuario Elaborador": "concepto",
  },
  "Detalle Aprobación": {
    ...titulosDefecto["Detalle Aprobación"],
    "Estado Core": (array, movi) => {
      return getValueByPath(movi, "state") ?? getValueByPath(array, "estado");
    },
  },
  "Detalle Transacción Financiera": {
    "A Favor de": "beneficiario",
    Identificacion: "identificacion",
    Concepto: "concepto",
    "Cuenta de Pago": "Fecha Elaboración",
    "Estado Core": "paymentOrder.paymentOrderStatus",
    "Fecha de la orden de pago": "paymentOrder.paymentOrderDate",
    "Cuenta de Pago": "paymentOrder.paymentAccount",
  },
  Factura: {
    "Número Factura": "number",
    "Número Autorización": "authorizationNumber",
    "Fecha Emisión": "receptionDate",
    "Valido Hasta": "expirationDate",
    "Fecha Recepción": "receptionDate",
    "Fecha Pago": "paymentDate",
    Descripción: "description",
    Conceptos: (array, movi, df) => {
      let concepto = getValueByPath(df, "concepts") || [];
      return concepto.map((c) => c.description).join(", ");
    },
    Valor: "concepts.0.valor",
    IVA: "taxValue",
    Subtotal: "subtotal",
    Total: "total",
  },
};
let mapTitulosFinanciero = {
  RESERVAS: {
    ...titulosDefecto,
    ["Detalle Transacción"]: {
      ...titulosDefecto["Detalle Transacción"],
      Motivo: "concepto",
    },
  },
  INDEMNIZACIONES: { ...titulosIndemnizacion },
  GASTOS: {
    ...titulosIndemnizacion,
    ["Detalle Transacción"]: {
      ...titulosDefecto["Detalle Transacción"],
      Transacción: () => "Gasto",
      Tipo: "tipo",
      "Forma de Pago": "tipo_pago",
      Sucursal: "sucursal",
    },
  },
  RECOVERY: {
    ...titulosDefecto,
    ["Detalle Transacción"]: {
      ...titulosDefecto["Detalle Transacción"],
      Transacción: () => "Recovery",
      Sucursal: "sucursal",
      Tipo: (array, movi) => {
        return getValueByPath(array, "tipo")?.toUpperCase() || "-";
      },
      "Usuario Creación": "usuario_creacion",
      "Comentario Usuario Elaborador": () => "Automático",
    },
    ["Detalle Aprobación"]: {
      ...titulosDefecto["Detalle Aprobación"],
      Aprobador: "usuario_aprobador",
      "Comentario Aprobador": "comentario_aprobador",
    }
  }
  /*SALVAMENTO: {
    SALVAMENTO: {
      "Sub reclamo": 0,
      "Descripcion Ítem": 1,
      Clase: 2, //heredado del historial
      Tipo: 3, //heredado del historial
      Estado: 4,
      Descripción: 5,
      Detalle: 6,
      Sucursal: 7,
      "Punto Venta": 8,
      Cantidad: 9,
      "Valor Estimado": 10,
      "Valor Total": 11,
      "Valor Final": 12,
      Ubicación: 13,
    },
    OFERTA: {
      Cliente: 14,
      "Fecha Oferta": 15,
      Valor: 16,
      Observación: 17,
      "Es Ganadora": 18,
      "Tipo Documento": 19,
    },
  },*/
};
/*mapTitulosFinanciero.SUBROGACIONES = {
  SUBROGACIONES: {
    ...mapTitulosFinanciero.SALVAMENTO.SALVAMENTO,
  },
  OFERTA: {
    ...mapTitulosFinanciero.SALVAMENTO.OFERTA,
  },
};*/
//Quitar Estado Core de Recovery
delete mapTitulosFinanciero.RECOVERY["Detalle Aprobación"]["Estado Core"];
delete mapTitulosFinanciero.RECOVERY["Detalle Transacción"]["Estado Core"];


$(document).ready(function () {
  function hideAllTabs() {
    [
      "grd_financiero_reservas",
      "grd_financiero_indem",
      "grd_financiero_gastos",
      "grd_financiero_salvamento",
      "grd_financiero_subrogaciones",
    ].forEach((gridId) => {
      $(`#${gridId}`).hide();
    });
  }

  toggleWithRow("#grid_datos_financieros2", false);
  // Manejo de clics

  hideAllTabs();
  $("#financiero-detail-container").hide();
  llenarReservaInicial();
  ajustarReservasAudatex();
});

function activarGridsFinancieros() {
  function activarGrid(grid_id, key, image) {
    makeGridSelectionable(grid_id);
    $(`#${grid_id}`)
      .off("row-selected")
      .on("row-selected", async (e, data) => {
        item = data.item;
        console.log("Historico seleccionado:", item);
        let $html = await getHtmlMovimiento(mapTitulosFinanciero[key], item);
        showModal({
          titleImage: image,
          title: "Detalles",
          content: $html,
          okButtonText: "Aceptar",
          okIcon: "far fa-check-circle",
          cancelButtonText: "",
        }).then((result) => {
          $("#" + grid_id)
            .find(".grid-row-selected")
            .removeClass("grid-row-selected");
        });
      });
  }

  activarGrid(
    "grd_financiero_reservas",
    "RESERVAS",
    "https://zurich.widen.net/content/ntk6ekmpqv/jpeg/Chart4_Print_CMYK.jpeg?w=2048&h=1365&position=c&color=ffffffff&quality=80&u=aox0vr"
  );

  activarGrid(
    "grd_financiero_indem",
    "INDEMNIZACIONES",
    "https://zurich.widen.net/content/ntk6ekmpqv/jpeg/Chart4_Print_CMYK.jpeg?w=2048&h=1365&position=c&color=ffffffff&quality=80&u=aox0vr"
  );
  activarGrid(
    "grd_financiero_gastos",
    "GASTOS",
    "https://zurich.widen.net/content/ntk6ekmpqv/jpeg/Chart4_Print_CMYK.jpeg?w=2048&h=1365&position=c&color=ffffffff&quality=80&u=aox0vr"
  );

  calcularValorIncurrido();
}

async function eliminarMovimientoFinanciero(array) {
  let $htmlConfirmacion = `
    <div style="font-size: 16px; color: #2167AE;">¿Está seguro de que desea eliminar este movimiento financiero?</div>`;
  let result = await showModal({
    title: "Confirmar Eliminación",
    content: $htmlConfirmacion,
    okButtonText: "Eliminar",
    okIcon: "fas fa-trash",
    cancelButtonText: "Cancelar",
    cancelIcon: "fas fa-times",
  });
  if (!result.confirmed) {
    return;
  }
  const grids = [
    { name: "grd_financiero_reservas" },
    { name: "grd_financiero_indem" },
    { name: "grd_financiero_gastos" },
  ];

  const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

  let resultado = await getAsyncDatos({
    url: ruta,
    method: "DELETE",
    body: {
      'id_externo': array['id_externo'],
    },
    params: {
      action: "deleteMovimientoFinanciero",
    }
  });
  console.log("Resultado de la eliminación de movimiento financiero:", resultado);
  let eliminados = resultado.data;
  /*
    for (let g of grids) {
      eliminados += deleteRowWhere({
        gridId: g.name,
        callback: (rowData) => {
          let id = rowData.id;
          if (id.startsWith("RA")) {
            id = id.split("/").slice(1).join("/");
          }
          return id === array["id"];
        },
        byTitulos: true,
      });
    }*/

  if (eliminados) {
    showAlert({
      type: "success",
      message: "Movimientos financieros eliminados correctamente.",
    });
  } else {
    showAlert({
      type: "error",
      message: "No se encontraron movimientos financieros para eliminar.",
    });
  }
  /*saveForm(null,
    "Los movimientos financieros fueron guardados exitosamente."
  );*/
  $("#financiero-detail-container").hide();
  renderFinanciero();
}


async function llenarReservaInicial() {
  let res = await consultarHistoricosDetallePorCliente();
  async function subirReserva(data) {
    const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

    let resultado = await getAsyncDatos({
      url: ruta,
      method: "POST",
      body: {
        'case_number': caseData?.APP_NUMBER,
        'id_case': taskData?.process_request_id,
        ...data
      },
      params: {
        action: "addReserva",
      }
    });
    return resultado;
  }

  //console.log("Respuesta de reservas iniciales:", res);

  const subClaims = res?.subClaims || [];

  subClaims.forEach((sub) => {
    const coverages = sub?.coverages || [];

    coverages.forEach((cov) => {
      let reserves = cov?.reserves || [];

      if (!Array.isArray(reserves)) {
        reserves = [reserves];
      }
      reserves
        .filter((r) => r.reason?.toLowerCase() === "apertura subreclamo")
        .forEach(async (reservas) => {
          console.log(
            "Procesando reserva de apertura:",
            sub.subClaimId,
            reservas
          );
          // Buscar si ya existe en el grid
          let yaExiste = findInGrid2({
            gridId: "grd_financiero_reservas",
            byTitulos: true,
            callback: (row, i, datos) =>
              row.Concepto?.toLowerCase() === "apertura subreclamo" &&
              row.cobertura == sub.subClaimId,
          });
          /*console.log("¿Ya existe la reserva de apertura?", yaExiste);
          if (yaExiste) return; // ya cargado → no lo agregamos de nuevo*/

          let status = reservas.as2Status || [];
          let aData = {
            fecha: reservas.dateReserve || "-",
            cobertura_nombre: cov.coverageName || "-",
            valor: reservas.totalValue || "-",
            concepto: reservas.reason || "-",
            tipo: (reservas.reserveType || "-").toUpperCase(),
            estado: reservas.status || "-",
            usuario_generador: reservas.generator || "-",
            usuario_aprobador: status[0]?.authority || "-",
            comentario_generador: status[0]?.comments || "-",
            id_externo: reservas.reserveNumber || "-",
            cobertura_codigo: sub.subClaimId || "-",
            tipo_movimiento: "INDEMNIZACION",
            comentario_aprobador: "-",
            movimiento_label: "INCREMENTO",
            tipo_aprobacion: "Automático",
            integracion: "INTEGRADO"
          };

          let resultadoSubida = await subirReserva(aData);
          console.log("Resultado de la subida de reserva:", resultadoSubida);
          showLoader(false);
          if (!resultadoSubida || typeof resultadoSubida === "string" || resultadoSubida.data?.success === false) {
            /*showAlert({
              type: "error",
              message: resultadoSubida.data?.message || "Error al guardar la reserva en el servicio. Intente nuevamente.",
            });*/
          }
          let casoEncontrado = /*findInGrid2({
            gridId: "grd_casos_siniestro",
            callback: (row, i, datos) =>
              row["grd_casos_cobertura"] == cov.coverageId,
          });*/ null;
          if (
            casoEncontrado &&
            casoEncontrado.data.grd_casos_estado == "EN ESPERA"
          ) {
            console.log(
              "Actualizando cobertura en grid de casos:",
              casoEncontrado
            );
            $("#grd_casos_siniestro").setValue(
              "PENDIENTE",
              casoEncontrado.index + 1,
              7
            ); // columna estado);
            $("#grd_casos_siniestro").setValue(
              sub.subClaimId,
              casoEncontrado.index + 1,
              15
            ); // columna estado);
          }
        });
    });
  });

  renderFinanciero();
  validarResServicios();
}


async function validarReservasCoverturaCerrada() {
  async function updateReserva(data) {
    const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

    let resultado = await getAsyncDatos({
      url: ruta,
      method: "POST",
      body: {
        'case_number': caseData?.APP_NUMBER,
        ...data
      },
      params: {
        action: "updateReserva",
      }
    });
    return resultado;
  }

  async function buscarDecremento($id_externo) {
    let data = await getAsyncDatos({
      url: "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php",
      method: "POST",
      body: {
        'case_number': caseData?.APP_NUMBER || "",
        'id_externo': $id_externo,
        'grid': "RESERVA"
      },
      params: {
        action: "getDetalleMovimiento",
      }
    });
    return data;
  }
  let casosSiniestro = getObjectValueGrid("grd_casos_siniestro");
  for (caso of casosSiniestro) {
    if (caso && (caso["grd_casos_estado"].includes("CERRADO") || caso["grd_casos_estado"].includes("CIERRE"))) {
      let id_subreclamo = caso["id_subreclamo"] ?? '';
      if (!id_subreclamo) {
        continue; // No hay subreclamo asociado, no hacemos nada
      }
      $id_externo = "RC/" + id_subreclamo;
      let data = await buscarDecremento($id_externo);
      data = data.data || {};
      if (!data || !data.id) {
        console.error("No se encontró el detalle del movimiento para la reserva:", $id_externo);
        await crearDecrementoAutomatico(id_subreclamo);

        data = await buscarDecremento($id_externo);
        data = data.data || {};
      }

      if (data.integracion.toLowerCase() === "integrado") {
        continue; // Si ya está integrado, no hacemos nada
      }


      console.log("Actualizando cobertura en grid de casos:", caso);
      let aData = {
        ...data,
        integracion: "INTEGRADO",
        estado: "AUTORIZADO",
      }
      console.log(aData);
      await updateReserva(aData);

    } else {
      // console.log("Caso no cerrado, no se realiza acción:", caso);
    }
  }
  renderFinanciero();
}

function filtrarReservas(tipo, fun = null) {
  let val = $("#grd_financiero_reservas").getValue();
  setTitleGrid({
    gridId: "grid_datos_financieros_uno",
    mapTitulos: {
      0: "RESERVAS",
    },
  });
  val = val.filter((item) => item[12] === tipo);
  llenarGridArray({
    gridId: "grid_datos_financieros_uno",
    list: val,
    mapeo: [
      {
        field: "2",
        /*function: (value, item) => {
                if (item[3] != "INCREMENTO") {
                  return "-" + item[1];
                }
              },*/
      },
      {
        field: "10",
      },
    ],
  });
  makeGridSelectionable("grid_datos_financieros_uno");
  $("#grid_datos_financieros_uno").off("row-selected");
  $("#grid_datos_financieros_uno").on("row-selected", (e, data) => {
    let item = data.item;
    filtrarGrid({
      gridId: "grd_financiero_reservas",
      filtros: {
        10: item[1],
      },
    });
    fun && fun();
    $("#grd_financiero_reservas").show();
  });
}

function filtrarPagosGastos(tipo, fun = null) {
  setTitleGrid({
    gridId: "grid_datos_financieros2",
    mapTitulos: {
      0: tipo,
    },
  });
  let datos =
    tipo === "GASTOS"
      ? $("#grd_financiero_gastos").getValue()
      : $("#grd_financiero_indem").getValue();
  llenarGridArray({
    gridId: "grid_datos_financieros2",
    list: datos,
    mapeo: [
      {
        field: "5",
      },
      {
        field: "15",
      },
    ],
  });
  makeGridSelectionable("grid_datos_financieros2");
  $("#grid_datos_financieros2").off("row-selected");
  $("#grid_datos_financieros2").on("row-selected", (e, data) => {
    let item = data.item;
    filtrarGrid({
      gridId:
        tipo === "GASTOS" ? "grd_financiero_gastos" : "grd_financiero_indem",
      filtros: {
        15: item[1],
      },
    });
    fun && fun();
    $(
      tipo === "GASTOS" ? "#grd_financiero_gastos" : "#grd_financiero_indem"
    ).show();
  });
}

function filtrarRecoSalv(tipo, fun = null) {
  setTitleGrid({
    gridId: "grid_datos_financieros2",
    mapTitulos: {
      0: tipo,
    },
  });
  let datos =
    tipo === "SALVAMENTO"
      ? $("#grd_financiero_salvamento").getValue()
      : $("#grd_financiero_subrogaciones").getValue();
  llenarGridArray({
    gridId: "grid_datos_financieros2",
    list: datos,
    mapeo: [
      {
        field: "4",
      },
      {
        field: "14",
      },
    ],
  });
}

async function getHtmlMovimiento(map, array) {
  let idMovimiento = array.id_externo || "";
  const container = document.createElement("div");
  const documentos = {};
  const endorsement = caseData?.frm_item_seleccionado?.endorsementItemId; // 20804650840921;
  const urlBase =
    "/sysworkflow/es/3zurich/beesmartec/services/claims/portal/includes/global/externo-services/business.php?endorsement=" +
    endorsement +
    "&opcion=preview&";
  let movi = {};

  container.classList.add("modal-grid");
  container.style.display = "grid";
  container.style.gridTemplateColumns = "1fr 1fr"; // Dos columnas de igual ancho
  container.style.gap = "15px"; // Espacio entre filas y columnas
  container.style.padding = "10px 5%";
  container.style.marginBottom = "20px";
  container.style.columnGap = "5%";

  if (map["Detalle Transacción Financiera"]) {
    movi = await buscarMovimientoFinanciero(idMovimiento);
    console.log(movi);

    if (movi?.paymentOrder?.paymentOrderId)
      documentos[
        "Orden de Pago"
      ] = `PAYMENT_ORDER_DOCUMENT=${movi.paymentOrder.paymentOrderId}`;
    if (movi?.paymentOrder?.debitCreditNoteId)
      documentos[
        "Nota Debito"
      ] = `CLIENT_DEBIT_NOTE_DOCUMENT=${movi.paymentOrder.debitCreditNoteId}`;
    /*if (movi?.subClaimId)
      documentos[
        "Acta Finiquito"
      ] = `SETTLEMENT_RE_AGREEMENT_DOCUMENT=${movi.subClaimId}`;*/
    if (movi?.rasaInvoiceId)
      documentos.Rasa = `RASA_DOCUMENT=${movi.rasaInvoiceId}`;
    if (movi?.subClaimId)
      documentos[
        "Acta Finiquito"
      ] = `SETTLEMENT_AGREEMENT_DOCUMENT=${movi.subClaimId}`;
    console.log("Documentos a mostrar:", documentos);

    /*documentos["Orden de Pago"] = `PAYMENT_ORDER_DOCUMENT=22858042382760`;
    documentos["Nota Debito"] = `CLIENT_DEBIT_NOTE_DOCUMENT=23458639449151`;
    documentos[
      "Acta Finiquito"
    ] = `SETTLEMENT_RE_AGREEMENT_DOCUMENT=27273137068176`;
    documentos["Rasa"] = `RASA_DOCUMENT=22858042382776`;
    documentos["Nota Credito"] = `SETTLEMENT_AGREEMENT_DOCUMENT=27273137068176`;*/
  }

  const botonReloadContainer = document.createElement("div");
  botonReloadContainer.style.gridColumn = "1 / -1"; // Ocupa ambas columnas
  botonReloadContainer.style.display = "flex";
  botonReloadContainer.style.justifyContent = "flex-end";
  if (
    (getValueByPath(array, "integracion") || "").toLowerCase() ===
    "no integrado"
  ) {//Desactivado temporalmente
    map["Detalle Aprobación"]["Mensaje de Error"] = () =>
      array["error"] ||
      "Error de servicio financiero, contactar con el equipo de mesa de ayuda";
    const botonReload = document.createElement("button");
    let botonPresionado = false;
    botonReload.title = "Reintentar Integración";
    botonReload.setAttribute("type", "button");
    botonReload.style.color = "#2167AE";
    botonReload.style.background = "none";
    botonReload.style.display = "flex";
    botonReload.style.flexDirection = "column";
    botonReload.style.alignItems = "center";
    botonReload.style.padding = "8px 12px";
    botonReload.style.gap = "5px";
    botonReload.style.border = "none";
    botonReload.style.cursor = "pointer";
    botonReload.onclick = () => {
      if (botonPresionado) return;
      botonPresionado = true;// Evitar múltiples clics
      this.disabled = true; // Deshabilitar el botón
      console.log("Reintentando integración para:", array);
      if (array.grid == "RECUPERO") {
        guardarSSEnServicio(array);
      } else if (array.grid == "RESERVA") {
        guardarReservaEnServicio?.(array);
      } else {
        guardarPagoGastoEnServicio?.(array);
      }
      $("#financiero-detail-container").html("");
      $("#financiero-detail-container").hide();
    };
    const icono = document.createElement("i");
    icono.classList.add("fas", "fa-sync-alt");
    icono.style.fontSize = "24px";
    botonReload.appendChild(icono);
    const spanText = document.createElement("span");
    spanText.textContent = " Reintentar Integración";
    spanText.style.fontSize = "16px";
    spanText.style.fontWeight = "bold";
    spanText.style.marginLeft = "8px";
    botonReload.appendChild(spanText);

    //botonReloadContainer.appendChild(botonReload);
  }

  if (
    (getValueByPath(array, "integracion") || "").toLowerCase() ===
    "no integrado" ||
    (getValueByPath(array, "estado") || "").toLowerCase() === "rechazado"
  ) {
    const botonEliminar = document.createElement("button");
    botonEliminar.title = "Eliminar Movimiento";
    botonEliminar.setAttribute("type", "button");
    botonEliminar.style.color = "#2167AE";
    botonEliminar.style.background = "none";
    botonEliminar.style.display = "flex";
    botonEliminar.style.flexDirection = "column";
    botonEliminar.style.alignItems = "center";
    botonEliminar.style.padding = "8px 12px";
    botonEliminar.style.gap = "5px";
    botonEliminar.style.border = "none";
    botonEliminar.style.cursor = "pointer";
    botonEliminar.onclick = () => {
      console.log("Eliminando movimiento financiero para:", array);
      eliminarMovimientoFinanciero?.(array);
    };
    const iconoEli = document.createElement("i");
    iconoEli.classList.add("fas", "fa-trash-alt");
    iconoEli.style.fontSize = "24px";
    botonEliminar.appendChild(iconoEli);
    const spanTextEli = document.createElement("span");
    spanTextEli.textContent = " Eliminar Movimiento";
    spanTextEli.style.fontSize = "16px";
    spanTextEli.style.fontWeight = "bold";
    spanTextEli.style.marginLeft = "8px";
    botonEliminar.appendChild(spanTextEli);

    botonReloadContainer.appendChild(botonEliminar);
  }

  container.appendChild(botonReloadContainer);
  for (const [seccion, datos] of Object.entries(map)) {
    // Agregar el título de la sección centrado
    const sectionTitle = document.createElement("h3");
    sectionTitle.textContent = seccion;
    if (
      seccion === "Detalle Transacción" &&
      map["Detalle Transacción Financiera"]
    )
      sectionTitle.textContent +=
        " - Orden de Pago: " +
        (movi?.paymentOrder?.orderNumber || "No definido");

    sectionTitle.classList.add("modal-section-title");
    sectionTitle.style.gridColumn = "1 / -1"; // Ocupa ambas columnas
    sectionTitle.style.textAlign = "start";
    sectionTitle.style.fontSize = "19px";
    sectionTitle.style.color = "#04226a";
    sectionTitle.style.margin = "10px 0 5px 0";
    //sectionTitle.style.borderBottom = "1px solid #ccc";
    sectionTitle.style.paddingBottom = "5px";
    sectionTitle.style.marginBottom = "20px";
    container.appendChild(sectionTitle);

    if (
      Object.keys(documentos).length > 0 &&
      seccion === "Detalle Transacción"
    ) {
      const documentsContainer = document.createElement("div");
      documentsContainer.classList.add("modal-section-title");
      documentsContainer.style.gridColumn = "1 / -1"; // Ocupa ambas columnas
      documentsContainer.style.display = "flex";
      documentsContainer.style.justifyContent = "space-evenly";
      documentsContainer.style.alignItems = "center";
      documentsContainer.style.color = "#04226a";
      documentsContainer.style.paddingBottom = "5px";
      documentsContainer.style.marginBottom = "20px";

      for (const [docTitle, docValue] of Object.entries(documentos)) {
        const item = document.createElement("div");
        item.classList.add("modal-item");
        item.style.display = "flex";
        item.style.flexDirection = "column";
        item.style.alignItems = "center";
        item.style.gap = "10px";
        const titleElement = document.createElement("h4");
        titleElement.textContent = `${docTitle}`;
        titleElement.style.color = "#2167AE";
        titleElement.style.margin = "0";
        titleElement.style.fontSize = "15px";
        titleElement.style.fontWeight = "bold";

        const aElement = document.createElement("a");
        aElement.textContent = "";
        aElement.style.margin = "0";
        aElement.style.fontSize = "28px";
        aElement.style.color = "#2167AE";
        aElement.classList.add("fas", "fa-file-alt"); //icono de preview
        aElement.href = urlBase + docValue;

        if (docTitle == "Acta Finiquito") {
          const baseUrl = window.location.origin;
          const caseId = taskData?.process_request_id;
          console.log("idMovimiento " + idMovimiento);
          aElement.href = baseUrl + "/sysworkflow/es/3zurich/beesmartec/services/claims/portal/includes/global/externo-services/documentos_api.php?opcion=actaFiniquito&case_id=" + caseId + "&movimiento=" + idMovimiento;//Tienes api 
        }
        aElement.target = "_blank";
        item.appendChild(aElement);
        item.appendChild(titleElement);
        documentsContainer.appendChild(item);
      }
      container.appendChild(documentsContainer);
    }
    let datosFactura = {};
    if (seccion === "Factura") {
      datosFactura = getJsonValue(array.factura || "{}") || {};
    }

    if (seccion === "Factura" && Object.keys(datosFactura).length === 0) {
      const noData = document.createElement("p");
      noData.textContent = "No hay datos disponibles";
      noData.style.gridColumn = "1 / -1"; // Ocupa ambas columnas
      noData.style.textAlign = "center";
      noData.style.fontSize = "15px";
      noData.style.color = "#2167AE";
      container.appendChild(noData);
      continue;
    }

    // Iterar sobre los títulos dentro de la sección
    for (const [titulo, index] of Object.entries(datos)) {
      let valor = "";
      if (typeof index === "function") {
        valor = index(array, movi, datosFactura) ?? "No definido";
      } else {
        valor =
          getValueByPath(array, index) ??
          getValueByPath(movi, index) ??
          "No definido";
        valor =
          seccion === "Factura"
            ? getValueByPath(datosFactura, index) ?? "No definido"
            : valor;
      }

      const item = document.createElement("div");
      item.classList.add("modal-item");
      item.style.display = "grid";
      item.style.gridTemplateRows = "auto";
      item.style.gap = "20px";

      const titleElement = document.createElement("h4");
      titleElement.textContent = `${titulo}:`;
      titleElement.style.color = "#2167AE";
      titleElement.style.margin = "0";
      titleElement.style.fontSize = "15px";
      titleElement.style.fontWeight = "bold";

      const valueElement = document.createElement("p");
      valueElement.innerHTML = valor;
      valueElement.style.margin = "0";
      valueElement.style.fontSize = "14px";
      valueElement.style.color = "#2167AE";
      valueElement.style.wordBreak = "break-word";
      valueElement.style.whiteSpace = "pre-wrap";
      valueElement.style.backgroundColor = "#f9f9f9";
      valueElement.style.padding = "5px 10px";
      valueElement.style.borderRadius = "5px";
      let titulosAccion = ["Conceptos"];
      if (seccion === "Factura") {
        const allWidthColumns = ["Descripción", "Conceptos"];
        if (allWidthColumns.includes(titulo)) {
          item.style.gridColumn = "1 / -1"; // Ocupa ambas columnas
        }
        if (titulosAccion.includes(titulo)) {
          let htmlFactura = ``;
          let conceptos = datosFactura.concepts || [];
          conceptos.forEach((concepto, i) => {
            htmlFactura += `
            <div style="border: 1px solid #ccc; border-radius: 5px; padding: 10px; margin-bottom: 10px;">
              <h4 style="margin: 0 0 5px 0; color: #2167AE;">Concepto ${i + 1
              }</h4>
              <p style="margin: 0;"><strong>Descripción:</strong> ${concepto.description || "No definido"
              }</p>
              <p style="margin: 0;"><strong>Valor:</strong> ${concepto.valor || "No definido"
              }</p>
            </div>
          `;
          });
          let content = `
          <div>
            ${htmlFactura}
          </div>
        `;
          valueElement.onclick = () => {
            showModal({
              title: titulo,
              content: content,
              okButtonText: "Aceptar",
              okIcon: "far fa-check-circle",
              cancelButtonText: "",
            });
          };
          valueElement.style.cursor = "pointer";
          valueElement.style.textDecoration = "underline";
        }
      }


      item.appendChild(titleElement);
      item.appendChild(valueElement);
      container.appendChild(item);
    }

  }

  if (array.resumen) {
    window.resumen = getJsonValue(array.resumen);
    container.insertAdjacentHTML("beforeend", cargarHtmlResumen());
    container.insertAdjacentHTML("beforeend", cargarHtmlResumenRasa());
  }
  return container;
}

async function buscarMovimientoFinanciero(id) {
  showLoader(true);
  let historicoDetail = await consultarHistoricosDetallePorCliente();
  if (typeof historicoDetail === "string") {
    showAlert({
      type: "error",
      message:
        "Error en el servicio de 'Historicos'. No se pudieron obtener los detalles del movimiento financiero.",
    });
    return null;
  }
  showLoader(false);
  console.log("Buscando movimiento con ID:", id, historicoDetail);

  const items = (historicoDetail?.subClaims ?? [])
    .flatMap((sub) => sub.coverages ?? [])
    .flatMap((cov) => [...(cov.indemnizations ?? []), ...(cov.expenses ?? [])]);

  return (
    items.find(
      (item) => item.indemnizationId === id || item.expenseId === id
    ) || null
  );
}

function calcularValorIncurrido() {
  /*let valReservas = $("#grd_financiero_reservas").getValue();
  let valIndemnizaciones = $("#grd_financiero_indem").getValue();
  let valGastos = $("#grd_financiero_gastos").getValue();
  let monto = 0;
  let estadosInvalidos = ["RECHAZADO", "DEVUELTO"];
  monto = valReservas.reduce((acc, item) => {
    let valor = parseFloat(item[2]) || 0;
    let estado = item[5] || "";
    if (!estadosInvalidos.includes(estado)) {
      return acc + Math.abs(valor);
    }
    return acc;
  }, 0);
  console.log("Valor reservas:", monto);
  monto += valIndemnizaciones.reduce((acc, item) => {
    let valor = parseFloat(item[5]) || 0;
    let estado = item[6] || "";
    if (!estadosInvalidos.includes(estado)) {
      return acc + Math.abs(valor);
    }
    return acc;
  }, 0);
  console.log("Valor indemnizaciones:", monto);
  monto += valGastos.reduce((acc, item) => {
    let valor = parseFloat(item[5]) || 0;
    let estado = item[6] || "";
    if (!estadosInvalidos.includes(estado)) {
      return acc + Math.abs(valor);
    }
    return acc;
  }, 0);
  console.log("Valor gastos:", monto);
  $("#frm_valor_incurrido").setValue(monto);*/
}

/*async function guardarReserva(reserva) {
  let monto = Math.abs(NumberSafe(reserva.tri_reservas_valor || "0"));
  let ids = getObjectValueGrid("grd_financiero_reservas", true)?.map(
    (item) => item["id"]
  );
  let uuid = generarIDUnico(5, ids);
  let isRecovery =
    reserva.tri_reservas_subreclamo == "SUBROGACION" ||
    reserva.tri_reservas_subreclamo == "SALVAMENTO";
  let idUnico = `BPM/${caseData.APP_NUMBER}/${caseData.tri_caso_core_num}/R${uuid}`;
  let incurrido = getIncurridoActual(reserva.tri_reservas_cobertura);
  let tipo = $("#tri_reservas_tipo").getText().toUpperCase() || "-";
  monto = tipo == "DECREMENTO" ? -monto : monto;
  monto = isRecovery ? -monto : monto;

  let totalIncurrido = isRecovery ? incurrido : incurrido + monto;
  let aData = [
    { value: new Date().toISOString().slice(0, 19) },
    { value: $("#tri_reservas_cobertura").getText() || "-" },
    { value: monto },
    { value: $("#tri_reservas_motivo").getText() || "-" },
    { value: tipo },
    { value: isRecovery ? "AUTORIZADO" : "EN ESPERA" },
    { value: caseData.tri_user_analista_label || "-" },
    { value: caseData.tri_user_analista_label || "-" },
    { value: new Date().toISOString().slice(0, 19) },
    { value: reserva.tri_reservas_comentario || "-" },
    { value: idUnico || "-" },
    { value: reserva.tri_reservas_cobertura || "-" },
    { value: reserva.tri_reservas_subreclamo || "-" },
    { value: "Movimiento dentro del LOA del Usuario" },
    { value: isRecovery ? reserva.tri_reservas_subreclamo + " " + tipo : tipo },
    { value: "Automático" },
    { value: totalIncurrido },
    { value: isRecovery ? "INTEGRADO" : "PENDIENTE" },
  ];
  /*if (isNaN(monto) || monto == 0) {
    showAlert({
      type: "warning",
      message: "El valor de la reserva debe ser mayor a 0.",
    });
    return;
  }
  let vresValida = await isReservaValida(
    monto,
    tipo,
    reserva.tri_reservas_cobertura,
    reserva.tri_reservas_subreclamo
  );
  if (!vresValida.valid && !isRecovery) {
    showAlert({
      type: "warning",
      message: vresValida.message,
    });
    return;
  }
  if (isRecovery) {
    let totalresReco = getTotalReservas(
      "SALVAMENTO",
      reserva.tri_reservas_cobertura
    );
    totalresReco += getTotalReservas(
      "SUBROGACION",
      reserva.tri_reservas_cobertura
    );
    totalresReco += monto;
    if (totalresReco < 0) {
      showAlert({
        type: "warning",
        message: `El movimiento dejaria la reserva en negativo`,
      });
      return;
    }
  }*/
/*
  let res = await getUsuarioAprobador(
    reserva.tri_reservas_motivo == 'MO-12' ? 'REAPERTURAS RESERVA' : "RESERVAS",
    getMayorIncurrido(totalIncurrido)
  );

  if (!res || res.status == "error") {
    showModal({
      title: "No es posible guardar la reserva",
      content: `<div style="font-size: 16px; color: #2167AE;">
        <p>No se pudieron obtener los datos del LOA, por lo tanto no se puede continuar con el trámite.</p>
      </div>`,
      okButtonText: "Aceptar",
      okIcon: "far fa-check-circle",
      cancelButtonText: "",
      cancelIcon: "",
    });
    return;
  }

  if (res && !res.autoaprobacion) {
    let mensaje = reserva.tri_reservas_motivo == 'MO-12' ? ' en un caso liquidado, por lo que se requiere aprobación de la re-apertura.' : ', lo cual excede el límite de autoaprobación.';
    let $html = `
    <div style="font-size: 16px; color: #2167AE;">
      <p>El valor incurrido mayor es de <strong style="font-size: 18px;">$${getMayorIncurrido(
      totalIncurrido
    ).toFixed(2)}</strong>${mensaje}</p>
      <p>Por lo tanto el caso se enviará a aprobación al usuario ${res.aprobador_nombre
      }. ¿Desea continuar con la reserva?</p>
    </div>`;

    let result = await showModal({
      title: "Confirmar Reserva",
      content: $html,
      okButtonText: "Sí, continuar",
      cancelButtonText: "No, cancelar",
      okIcon: "far fa-check-circle",
      cancelIcon: "far fa-times-circle",
    });

    if (result.confirmed) {
      let faltantes = validarFormularioRequeridos();
      if (faltantes.length > 0) {
        showAlert({
          type: "warning",
          message:
            "El campo " + faltantes[0] + " es requerido para continuar.",
        });
        return;
      }
      let valueReserva = $("#frm_accion").getInfo()?.options?.find(
        (opt) => opt.value.includes("RESERVA")
      );
      //let formulariosValidos = ["13207212168ed0ca3b102c1095506712", "42502771668d5a6c1b26054073323657"];
      if (!valueReserva /*|| !formulariosValidos.includes(valueReserva.formId)*//*) {
/*    showAlert({
type: "warning",
message: "No se puede continuar con la reserva en este formulario.",
});

return;
}
aData[5] = { value: "POR APROBAR" };
aData[17] = { value: "POR APROBAR" };
aData[15] = { value: "Manual" };
aData[13] = { value: "" };
aData[7] = { value: res.aprobador_nombre || "" };
showLoader(false);
//asiganr aprobadores
$("#tri_usuario_aprobador").setValue(res.aprobador || "");
$("#array_aprobadores").setValue(JSON.stringify(res.aprobadores || []));
let etiquetas = validarFormularioRequeridos();
if (etiquetas.length > 0) {
showAlert({
type: "warning",
message:
"Faltan campos requeridos por llenar: " + etiquetas.join(", "),
});
return;
}
console.log(aData);
return;
$("#grd_financiero_reservas").addRow(aData);

$("#frm_accion").setValue(valueReserva.value);
$("#frm_comentario").setValue("AUTODERIVACIÓN POR EXCESO DE LIMITE");
activarGridControls("grd_casos_siniestro");
toggleValidationForm(false);
$("form").first().trigger("submit");

}
return;
}

if (res && res.status == "error") {
showModal({
title: "No es posible guardar la reserva",
content: `<div style="font-size: 16px; color: #2167AE;">
<p>No se pudieron obtener los datos del LOA, por lo tanto no se puede continuar con la reserva.</p>
</div>`,
okButtonText: "Aceptar",
okIcon: "far fa-check-circle",
});
return;
}
showLoader(true);
console.log(aData);
return;
//Quitar prueba
if (!(await saveForm("66709905468cb36f54fd002051795956", null))) {
showAlert({
type: "error",
message:
"Error al guardar el formulario. Intente ingresar nuevamente al caso.",
});
return;
}
$("#grd_financiero_reservas").addRow(aData);
showLoader(false);
let reservas = getObjectValueGrid("grd_financiero_reservas", true);
aData = reservas[reservas.length - 1];
saveForm(
"66709905468cb36f54fd002051795956",
null
);
renderFinanciero();
if (!isRecovery) {
guardarReservaEnServicio?.(aData).then(value => {
saveForm(
"66709905468cb36f54fd002051795956",
"Movimiento Financiero guardado con éxito."
);
});
}
}*/

async function guardarReserva(reserva) {
  async function subirReserva(data) {
    const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

    let resultado = await getAsyncDatos({
      url: ruta,
      method: "POST",
      body: {
        'case_number': caseData?.APP_NUMBER,
        'id_case': taskData?.process_request_id,
        ...data
      },
      params: {
        action: "addReserva",
      }
    });
    return resultado;
  }
  if (!(await saveForm("66709905468cb36f54fd002051795956", null))) {
    showAlert({
      type: "error",
      message:
        "Error al guardar el formulario. Intente ingresar nuevamente al caso.",
    });
    return;
  }

  let monto = Math.abs(NumberSafe(reserva.tri_reservas_valor || "0"));
  let isRecovery = ["SUBROGACION", "SALVAMENTO"].includes(reserva.tri_reservas_subreclamo);
  let tipo = $("#tri_reservas_tipo").getText().toUpperCase() || "-";

  let aData = {
    cobertura_nombre: $("#tri_reservas_cobertura").getText() || "-",
    valor: monto,
    concepto: $("#tri_reservas_motivo").getText() || "-",
    tipo: tipo,
    estado: isRecovery ? "AUTORIZADO" : "EN ESPERA",
    usuario_generador: caseData.tri_user_analista || "-",
    usuario_aprobador: caseData.tri_user_analista || "-",
    comentario_generador: reserva.tri_reservas_comentario || "-",
    cobertura_codigo: reserva.tri_reservas_cobertura || "-",
    tipo_movimiento: reserva.tri_reservas_subreclamo || "-",
    comentario_aprobador: "Movimiento dentro del LOA del Usuario",
    movimiento_label: isRecovery ? reserva.tri_reservas_subreclamo + " " + tipo : tipo,
    tipo_aprobacion: "Automático",
    integracion: isRecovery ? "INTEGRADO" : "PENDIENTE"
  };
  let montoValidar = (isRecovery || tipo == "DECREMENTO") ? 0 : monto;
  let mayorIncurrido = await getMayorIncurrido(montoValidar, aData.cobertura_codigo || "");
  let res = await getUsuarioAprobador(
    reserva.tri_reservas_motivo == 'MO-12' ? 'REAPERTURAS RESERVA' : "RESERVAS",
    mayorIncurrido.mayorIncurrido
  );

  if (!res || res.status == "error") {
    showModal({
      title: "No es posible guardar la reserva",
      content: `<div style="font-size: 16px; color: #2167AE;">
        <p>No se pudieron obtener los datos del LOA, por lo tanto no se puede continuar con el trámite.</p>
      </div>`,
      okButtonText: "Aceptar",
      okIcon: "far fa-check-circle",
      cancelButtonText: "",
      cancelIcon: "",
    });
    return;
  }

  if (res && !res.autoaprobacion) {
    let mensaje = reserva.tri_reservas_motivo == 'MO-12' ? ' en un caso liquidado, por lo que se requiere aprobación de la re-apertura.' : ', lo cual excede el límite de autoaprobación.';
    let $html = `
    <div style="font-size: 16px; color: #2167AE;">
      <p>El valor incurrido mayor es de <strong style="font-size: 18px;">$${mayorIncurrido.mayorIncurrido.toFixed(2)}</strong>${mensaje}</p>
      <p>Por lo tanto el caso se enviará a aprobación al usuario ${res.aprobador_nombre
      }. ¿Desea continuar con la reserva?</p>
    </div>`;

    let result = await showModal({
      title: "Confirmar Reserva",
      content: $html,
      okButtonText: "Sí, continuar",
      cancelButtonText: "No, cancelar",
      okIcon: "far fa-check-circle",
      cancelIcon: "far fa-times-circle",
    });

    if (result.confirmed) {
      let valueReserva = $("#frm_accion").getInfo()?.options?.find(
        (opt) => opt.value.includes("RESERVA")
      );
      //let formulariosValidos = ["13207212168ed0ca3b102c1095506712", "42502771668d5a6c1b26054073323657"];
      if (!valueReserva /*|| !formulariosValidos.includes(valueReserva.formId)*/) {
        showAlert({
          type: "warning",
          message: "No se puede continuar con la reserva en este formulario.",
        });

        return;
      }
      aData.estado = "POR APROBAR";
      aData.integracion = "POR APROBAR";
      aData.tipo_aprobacion = "Manual";
      aData.comentario_aprobador = "";
      aData.usuario_aprobador = res.aprobador
      showLoader(false);
      //asiganr aprobadores
      $("#tri_usuario_aprobador").setValue(res.aprobador || "");

      $("#array_aprobadores").setValue(JSON.stringify(res.aprobadores || []));
      //$("#grd_financiero_reservas").addRow(aData);
      let resultadoSubida = await subirReserva(aData);
      console.log("Resultado de la subida de reserva:", resultadoSubida);
      if (!resultadoSubida || typeof resultadoSubida === "string" || resultadoSubida.data?.success === false) {
        showAlert({
          type: "error",
          message: resultadoSubida.data?.message || "Error al guardar la reserva en el servicio. Intente nuevamente.",
        });
        return;
      }
      $("#frm_accion").setValue(valueReserva.value);
      $("#frm_valor_incurrido_aprobacion").setValue(mayorIncurrido.mayorIncurrido || "");
      $("#frm_comentario").setValue("AUTODERIVACIÓN POR EXCESO DE LIMITE");
      $("#frm_id_movimientoFinanciero").setValue(resultadoSubida.data || "");
      activarGridControls("grd_casos_siniestro");
      showLoader(true);
      toggleValidationForm(false);
      $("form").first().trigger("submit");

    }
    return;
  }

  let resultadoSubida = await subirReserva(aData);
  console.log("Resultado de la subida de reserva:", resultadoSubida);
  showLoader(false);
  if (!resultadoSubida || typeof resultadoSubida === "string" || resultadoSubida.data?.success === false) {
    showAlert({
      type: "error",
      message: resultadoSubida.data?.message || "Error al guardar la reserva en el servicio. Intente nuevamente.",
    });
    return;
  }
  //Quitar prueba
  aData.id_externo = resultadoSubida.data;
  $("#frm_comentario").setValue("");
  //$("#frm_id_movimientoFinanciero").setValue(resultadoSubida.data || "");
  renderFinanciero();
  if (!isRecovery) {
    guardarReservaEnServicio?.(aData).then(value => {
      saveForm(
        "66709905468cb36f54fd002051795956",
        "Movimiento Financiero guardado con éxito."
      );
    });
  }
}

async function ajustarReservasAudatex() {

  let subtotal = caseData?.tri_valorAX_dp || 0;
  let isDP = true;
  if (subtotal <= 0) {
    subtotal = caseData?.tri_valorAX_rc || 0;
    isDP = false;
    if (subtotal <= 0) {
      console.warn("No hay valores pendientes", subtotal);
      return;
    }
  }

  if (!isDP) {
    console.warn("No activo para RC", isDP);
  }
  async function subirReserva(data) {
    const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

    let resultado = await getAsyncDatos({
      url: ruta,
      method: "POST",
      body: {
        'case_number': caseData?.APP_PARENT_NUMBER,
        'id_case': taskData?.process_request_id,
        ...data
      },
      params: {
        action: "subirReservaAudatex",
      }
    });
    return resultado;
  }

  async function consultarReservaAudatex(isDP = null) {
    const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

    let resultado = await getAsyncDatos({
      url: ruta,
      method: "POST",
      body: {
        'case_number': caseData?.APP_NUMBER || "",
        'is_dp': isDP
      },
      params: {
        action: "ajusteReservaAudatex",
      }
    });
    return resultado.data || {};
  }

  if (caseData?.ramo_bpm == "motor") {
    let respuesta = await consultarReservaAudatex(isDP);

    if (respuesta.success == true) {
      let aData = respuesta.data;
      aData.valor = Math.round(aData.valor * 100) / 100;

      let resultadoSubida = await subirReserva(aData);

      if (resultadoSubida?.data?.success != true) {
        showAlert({
          type: "error",
          message: "Error al crear reserva automatica audatex:\n " + (resultadoSubida?.data?.message || "")
        });
        let log_reservasAudatex = caseData?.log_reservasAudatex || [];

        log_reservasAudatex.push({
          error: resultadoSubida?.data?.message ?? null,
          fecha: new Date().toISOString()
        });
        caseData.log_reservasAudatex = log_reservasAudatex;
        saveForm(null, "", "", {
          "log_reservasAudatex": log_reservasAudatex
        });
      }
    } else {
      if (respuesta?.message) {
        showAlert({
          type: "error",
          message: respuesta?.message || "Error al consultar Reserva Audatex"
        });
      }
    }
    return;
  }
}

async function actualizarReserva(reserva) {
  async function updateReserva(data) {
    const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

    let resultado = await getAsyncDatos({
      url: ruta,
      method: "POST",
      body: {
        'case_number': caseData?.APP_NUMBER,
        ...data
      },
      params: {
        action: "updateReserva",
      }
    });
    return resultado;
  }
  showLoader(true);
  let oldData = window.currentEditData || {};
  if (!oldData || Object.keys(oldData).length == 0) {
    showAlert({
      type: "error",
      message: "No se pudo obtener la información de la reserva a editar.",
    });
    return;
  }
  console.log(oldData);
  /*index = index + 1; //ajustar por header*/
  let monto = Math.abs(NumberSafe(reserva.tri_reservas_valor || "0"));
  let isRecovery = ["SUBROGACION", "SALVAMENTO"].includes(reserva.tri_reservas_subreclamo);
  let tipo = $("#tri_reservas_tipo").getText().toUpperCase() || "-";

  let aData = {
    cobertura_nombre: $("#tri_reservas_cobertura").getText() || "-",
    valor: monto,
    concepto: $("#tri_reservas_motivo").getText() || "-",
    tipo: tipo,
    estado: isRecovery ? "AUTORIZADO" : "EN ESPERA",
    usuario_generador: caseData.tri_user_analista || "-",
    usuario_aprobador: caseData.tri_user_analista || "-",
    comentario_generador: reserva.tri_reservas_comentario || "-",
    cobertura_codigo: reserva.tri_reservas_cobertura || "-",
    tipo_movimiento: reserva.tri_reservas_subreclamo || "-",
    comentario_aprobador: "Movimiento dentro del LOA del Usuario",
    movimiento_label: isRecovery ? reserva.tri_reservas_subreclamo + " " + tipo : tipo,
    tipo_aprobacion: "Automático",
    integracion: isRecovery ? "INTEGRADO" : "PENDIENTE",
    id_externo: oldData.id_externo || null
  };
  let montoValidar = (isRecovery || tipo == "DECREMENTO") ? 0 : monto;
  let mayorIncurrido = await getMayorIncurrido(montoValidar, aData.cobertura_codigo || "");

  let res = await getUsuarioAprobador(
    reserva.tri_reservas_motivo == 'MO-12' ? 'REAPERTURAS RESERVA' : "RESERVAS",
    mayorIncurrido.mayorIncurrido
  );

  if (!res || res.status == "error") {
    showModal({
      title: "No es posible guardar la reserva",
      content: `<div style="font-size: 16px; color: #2167AE;">
        <p>No se pudieron obtener los datos del LOA, por lo tanto no se puede continuar con el trámite.</p>
      </div>`,
      okButtonText: "Aceptar",
      okIcon: "far fa-check-circle",
      cancelButtonText: "",
      cancelIcon: "",
    });
    return;
  }

  if (res && !res.autoaprobacion) {
    let $html = `
    <div style="font-size: 16px; color: #2167AE;">
      <p>El valor total de las reservas (incluyendo esta) es de <strong style="font-size: 18px;">$${mayorIncurrido.mayorIncurrido.toFixed(2)}</strong>, lo cual excede el límite de autoaprobación.</p>
      <p>Por lo tanto el caso se enviará a aprobación al usuario ${res.aprobador_nombre
      }. ¿Desea continuar con la reserva?</p>
    </div>`;
    showLoader(false);
    let result = await showModal({
      title: "Confirmar Reserva",
      content: $html,
      okButtonText: "Sí, continuar",
      cancelButtonText: "No, cancelar",
      okIcon: "far fa-check-circle",
      cancelIcon: "far fa-times-circle",
    });

    if (result.confirmed) {
      let valueReserva = $("#frm_accion").getInfo()?.options?.find(
        (opt) => opt.value.includes("RESERVA")
      );
      //let formulariosValidos = ["13207212168ed0ca3b102c1095506712", "42502771668d5a6c1b26054073323657"];
      if (!valueReserva /*|| !formulariosValidos.includes(valueReserva.formId)*/) {
        showAlert({
          type: "warning",
          message: "No se puede continuar con la reserva en este formulario.",
        });

        return;
      }
      aData.estado = "POR APROBAR";
      aData.integracion = "POR APROBAR";
      aData.tipo_aprobacion = "Manual";
      aData.comentario_aprobador = "";
      aData.aprobador = res.aprobador
      showLoader(false);
      //asiganr aprobadores
      $("#frm_valor_incurrido_aprobacion").setValue(mayorIncurrido.mayorIncurrido || "");
      $("#tri_usuario_aprobador").setValue(res.aprobador || "");
      $("#array_aprobadores").setValue(JSON.stringify(res.aprobadores || []));
      //$("#grd_financiero_reservas").addRow(aData);
      /*actualizarRegistroGrid({
        aData: aData,
        idGrid: "grd_financiero_reservas",
        indexRow: index,
      });*/
      let resultadoSubida = await updateReserva(aData);
      if (!resultadoSubida || typeof resultadoSubida === "string" || resultadoSubida.data?.success === false) {
        showAlert({
          type: "error",
          message: resultadoSubida.data?.message || "Error al guardar la reserva en el servicio. Intente nuevamente.",
        });
        return;
      }
      $("#frm_accion").setValue(valueReserva.value);
      $("#frm_comentario").setValue("AUTODERIVACIÓN POR EXCESO DE LIMITE");
      $("#frm_id_movimientoFinanciero").setValue(resultadoSubida.data || "");
      activarGridControls("grd_casos_siniestro");
      showLoader(true);
      toggleValidationForm(false);
      $("form").first().trigger("submit");
    }
    return;
  }

  let resultadoSubida = await updateReserva(aData);
  console.log("Resultado de la subida de reserva:", resultadoSubida);
  showLoader(false);
  if (!resultadoSubida || typeof resultadoSubida === "string" || resultadoSubida.data?.success === false) {
    showAlert({
      type: "error",
      message: resultadoSubida.data?.message || "Error al guardar la reserva en el servicio. Intente nuevamente.",
    });
    return;
  }
  $("#frm_id_movimientoFinanciero").setValue(resultadoSubida.data || "");
  //Quitar prueba

  /*actualizarRegistroGrid({
    aData: aData,
    idGrid: "grd_financiero_reservas",
    indexRow: index,
  });*/
  showLoader(false);
  /*let reservas = getObjectValueGrid("grd_financiero_reservas", true);
  aData = reservas[reservas.length - 1];*/
  renderFinanciero();
  if (!isRecovery) {
    guardarReservaEnServicio?.(aData).then(value => {
      saveForm(
        "66709905468cb36f54fd002051795956",
        "Movimiento Financiero guardado con éxito."
      );
    });
  }
}
/*function getMayorIncurrido(incurridoActual = 0) {
  let data = getSeparatedData();
  let incurridoMayor = 0;
  Object.values(data)
    .flat()
    .forEach((item) => {
      if (["RECHAZADO", "DEVUELTO"].includes(item.Estado)) return;

      let valor =
        item.grid === "grd_financiero_reservas"
          ? ["SALVAMENTO", "SUBROGACION"].includes(item.Tipo_movimiento)
            ? 0
            : NumberSafe(item.incurrido)
          : NumberSafe(item["incurrido"]);

      if (valor > incurridoMayor) {
        incurridoMayor = valor;
      }
    });
  if (incurridoActual > incurridoMayor) {
    incurridoMayor = incurridoActual;
  }
  return incurridoMayor;
}*/
async function getMayorIncurrido(valor = 0, cobertura = "") {
  const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

  const [incurridoActual, incurridoMayor] = await Promise.all([
    getAsyncDatos({
      url: ruta,
      method: "POST",
      body: {
        'case_number': caseData?.APP_NUMBER,
        'cobertura': cobertura
      },
      params: {
        action: "getIncurridoActual",
      }
    }),
    getAsyncDatos({
      url: ruta,
      method: "POST",
      body: {
        'case_number': caseData?.APP_NUMBER
      },
      params: {
        action: "getMayorIncurrido",
      }
    })
  ]);
  console.log(incurridoActual?.data, incurridoMayor?.data);
  const actual = Number(incurridoActual?.data ?? 0);
  const mayor = Number(incurridoMayor?.data ?? 0);

  const nuevoIncurrido = actual + Number(valor);

  return {
    actual,
    mayor,
    nuevoIncurrido,
    mayorIncurrido: Math.max(mayor, nuevoIncurrido)
  };
}

function getIncurridoActual(subClaimsId) {
  let data = getSeparatedData();
  data = data['coberturas'][subClaimsId] || data;
  console.log("Data para incurrido actual:", subClaimsId, data);
  console.log(data);
  let incurridoActual = 0;

  Object.values(data)
    .flat()
    .forEach((item) => {
      if (["RECHAZADO", "DEVUELTO"].includes(item.Estado)) return;

      let valor =
        item.grid === "grd_financiero_reservas"
          ? ["SALVAMENTO", "SUBROGACION"].includes(item.Tipo_movimiento)
            ? 0
            : NumberSafe(item.Valor)
          : NumberSafe(item["Valor OP"]);

      incurridoActual += valor;
    });

  return incurridoActual;
}

async function hayMovimientosPendientes() {
  return false;
}

async function canCloseCase() {

  let reservas = getTotalReservas();
  let totalresReco = getTotalReservas(
    "SALVAMENTO"
  );
  totalresReco += getTotalReservas(
    "SUBROGACION"
  );
  let totalReservas = reservas + totalresReco;
  if (totalReservas > 0) {
    showAlert({
      type: "warning",
      message: `No es posible cerrar el caso, existen reservas pendientes por un valor de $${totalReservas.toFixed(2)}.`,
    });
    return false;
  }
  return !await hayMovimientosPendientes();
}

/*async function guardarReservaEnServicio(aData, call = null) {
  showLoader(true);
  let res = await getAsyncDatos({
    method: "POST",
    body: {
      options: {
        analista: caseData?.tri_user_analista || "",
        action: aData["Tipo"] || "", // INCREMENTO, DECREMENTO
        id_claim: aData["cobertura"] || "", // caseData?.tri_response_core?.data?.id || "",
        monto: Math.abs(parseFloat(aData["Valor"])) || 0,
        motivo: aData["Concepto"] || "",
        fecha: new Date().toISOString().slice(0, 19),
        comentario: aData["Comentario Generador"] || "",
        reference: aData["id"] || "",
        app_number: caseData?.APP_NUMBER || "",
        //id_subreclamo: '', // Solo para APERTURAR, REAPERTURAR, ANULAR
      },
      opcion: "administrarReservas",
    },
  });
  showLoader(false);
  console.log("Respuesta de administrarReservas:", res);
  if (!res || res.error) {
    showAlert({
      type: "error",
      message: res.error || "Error al crear reserva",
    });
    $("#grd_financiero_reservas").setValue(
      "NO INTEGRADO",
      $("#grd_financiero_reservas").getValue().length,
      18
    );
    renderFinanciero();
    return;
  } else {
    if (typeof call === "function") call();
  }
}*/
async function guardarReservaEnServicio(aData, call = null) {
  showLoader(true);
  let res = await getAsyncDatos({
    method: "POST",
    body: {
      options: {
        analista: caseData?.tri_user_analista || "",
        action: aData.tipo || "", // INCREMENTO, DECREMENTO
        id_claim: aData.cobertura_codigo, // caseData?.tri_response_core?.data?.id || "",
        monto: Math.abs(parseFloat(aData.valor)) || 0,
        motivo: aData.concepto || "",
        fecha: new Date().toISOString().slice(0, 19),
        comentario: $("#frm_comentario").getValue() || aData.comentario_generador || "",
        reference: aData.id_externo || "",
        app_number: caseData?.APP_NUMBER || "",
        //aprobador: aData?.usuario_aprobador || ""
        //id_subreclamo: '', // Solo para APERTURAR, REAPERTURAR, ANULAR
      },
      opcion: "administrarReservas",
    },
  });
  showLoader(false);
  console.log("Respuesta de administrarReservas:", res);
  let estado = "EN ESPERA";
  let integracion = "PENDIENTE";
  if (!res || res.error) {
    showAlert({
      type: "error",
      message: res.error || "Error al crear reserva",
    });
    /*
    $("#grd_financiero_reservas").setValue(
      "NO INTEGRADO",
      $("#grd_financiero_reservas").getValue().length,
      18
    );*/
    integracion = "NO INTEGRADO";
    estado = "ERROR";
  } else {
    if (typeof call === "function") call();
  }
  let resultado = await getAsyncDatos({
    url: '/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php',
    method: "POST",
    body: {
      'id_externo': aData.id_externo,
      'integracion': integracion,
      'estado': estado,
      'case_number': caseData?.APP_NUMBER
    },
    params: {
      action: "updateReserva",
    }
  });
  renderFinanciero();
}

async function guardarPagoGastoEnServicio(aData, call = null) {
  showLoader(true);
  if (!(await saveForm("66709905468cb36f54fd002051795956", null))) {
    showAlert({
      type: "error",
      message:
        "Error al guardar el formulario. Intente ingresar nuevamente al caso.",
    });
    showLoader(false);
    return;
  }
  let isPago = !(["ANTICIPO_GASTO", "GASTO", "GASTO_AJUSTADOR"].includes(aData.tipo)); //si tiene mas de 27 campos es pago
  let factura = getJsonValue(aData.factura || "");
  let deducibleDatos = getJsonValue(aData?.datos_deducibles || "{}");
  let idDeducible = deducibleDatos.id_deducible || "";
  let idItem = idDeducible ? deducibleDatos.id_item || "" : "";
  let valueDeducible = deducibleDatos.value_deducible || 0;

  if (factura.id) {
    aData.valor_op = factura.total || -1;
  }
  if (aData.valor_op <= 0) {
    showAlert({ type: "error", message: "No se encontro valor total en la factura" });
  }

  console.log("Es pago:", isPago, aData);
  let res = await getAsyncDatos({
    method: "POST",
    body: {
      options: {
        analista: caseData?.tri_user_analista || "",
        action: isPago ? "PAGOS" : "GASTOS",
        id_claim: aData.cobertura_codigo || "", // caseData?.tri_response_core?.data?.id || "",
        monto: Math.abs(NumberSafe(aData.valor_op)) || 0,
        reference: aData.id_externo || "",
        comentario: $("#frm_comentario").getValue() || "",
        fecha: new Date().toISOString().slice(0, 19),
        app_number: caseData?.APP_NUMBER || "",
        type: aData.tipo || "", //LIQUIDACION/PAGO_PARCIAL/ANTICIPO - ANTICIPO_GASTO/GASTO/GASTO_AJUSTADOR
        paymentMethod: aData.tipo_pago || "",
        identification: aData.identificacion || "",
        beneficiaryName: aData.beneficiario || "",
        endorsementDeductibleId: idDeducible || "",
        endorsementDeductibleTypeId: idItem || "",
        deductibleValue: valueDeducible || 0,
        foreignPayment: Number(aData.es_exterior) === 1,
        exGratiaPayment: Number(aData.es_exgratia) === 1,
        generateDebitNote: Number(aData.genera_nd) === 1,
        generateExclusion: Number(aData.genera_exclusion) === 1,
        generateRasa: Number(aData.genera_rasa) === 1,
        deductRasa: Number(aData.descontar_rasa) === 1,
        valueRasa: Number(aData.genera_rasa) === 1
          ? (aData.valor_rasa || 0)
          : "",
        underinsurance: aData.infraseguro || "",
        depreciation: aData.depreciacion || "",
        lastDocumentDeliveryDate: getFechaUltimoDocumento(), // Agregar
        endosoDeducibleId: "", //No lo tengo
        haveInvoice: factura?.id ? true : false,
        invoiceId: factura?.id || null,
        beneficiaryId: aData.id_beneficiario
        //indemnizacionId: '', // Solo para ANULAR
      },
      opcion: "administrarPagosGastos",
    },
  });
  showLoader(false);
  console.log("Respuesta de administrarReservas:", res);
  if (res.error) {
    showAlert({ type: "error", message: res.error || "Error desconocido" });

    /*$("#" + idGrid).setValue(
      "NO INTEGRADO",
      $(`#${idGrid}`).getValue().length,
      isPago ? 25 : 33
    );*/
    renderFinanciero();
    return;
  } else {
    if (typeof call === "function") call();
  }
}

async function isReservaValida(monto, tipo, caso = null, tipo_sub = "") {
  let totalReservas = getTotalReservas(tipo_sub, caso);
  if (tipo == "DECREMENTO") {
    let total = totalReservas - Math.abs(monto);
    return {
      valid: total >= 0,
      message: "El movimiento dejaria la reserva en negativo",
    };
  }
  if (tipo == "INCREMENTO") {
    totalReservas = getTotalReservas();
    let insuredValue = caseData.frm_item_seleccionado?.insuredValue || 0;
    let total = totalReservas + Math.abs(monto);

    let find = findInGrid2({
      gridId: "grd_financiero_indem",
      callback: (item, index) => {
        return item.Tipo == "LIQUIDACION" && item.integracion == "INTEGRADO"; //LIQUIDACION
      },
      byTitulos: true,
    });
    if (find && find.data?.id) {
      movi = await buscarMovimientoFinanciero(find.data.id);
      if (movi) {
        let status = movi.state?.toUpperCase() || "";
        if (status != "CONTABILIZADA" && status != "CONTABILIZADO") {
          return {
            valid: false,
            message:
              "No es posible registrar una reserva mientras exista una orden de pago (liquidación) pendiente de contabilizar.\nPor favor, contabiliza primero la orden de pago para poder continuar.",
          };
        }
      }
    }
    return {
      valid: total <= insuredValue,
      message: `La reserva registrada supera el valor asegurado de la póliza (${insuredValue} usd)`,
    };
  }
  return false;
}

async function getTotalReservas(movimiento = null, caso = null) {
  /*let incrementosTotales = 0;
  let decrementosTotales = 0;
  let reservas = getObjectValueGrid("grd_financiero_reservas", true) || [];

  reservas = reservas.filter((item) => {
    let movi = item["Tipo_movimiento"] || "";
    if (movimiento) {
      return movi == movimiento;
    } else {
      return movi == "GASTOS" || movi == "INDEMNIZACION";
    }
  });
  reservas = reservas.filter((item) => {
    let estado = item.estado || "";
    return estado != "RECHAZADO" && estado != "DEVUELTO";
  });
  if (caso) {
    reservas = reservas.filter((item) => {
      let cobertura = item["cobertura"] || "";
      return cobertura == caso;
    });
  }
  console.log("Reservas para validación:", reservas);
  reservas.forEach((reserva) => {
    let valor = parseFloat(reserva["Valor"]) || 0;
    let tipo = reserva["Tipo"] || "";
    console.log("Evaluando reserva:", reserva, valor, tipo);
    if (tipo == "INCREMENTO") {
      incrementosTotales += Math.abs(valor);
    } else if (tipo == "DECREMENTO") {
      decrementosTotales += Math.abs(valor);
    }
  });
  console.log(incrementosTotales, decrementosTotales);

  return movimiento == "SALVAMENTO" || movimiento == "SUBROGACION"
    ? decrementosTotales - incrementosTotales
    : incrementosTotales - decrementosTotales;*/
  const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

  let resultado = await getAsyncDatos({
    url: ruta,
    method: "POST",
    body: {
      'case_number': caseData?.APP_NUMBER,
      'movimiento': movimiento,
      'cobertura': caso
    },
    params: {
      action: "getTotalReservas",
    }
  });
  return resultado?.data?.[1]?.total || 0;
}

async function crearReservaDesdePagoGasto(movimiento) {
  const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

  let resultado = await getAsyncDatos({
    url: ruta,
    method: "POST",
    body: {
      'case_number': caseData?.APP_NUMBER,
      'id_externo': movimiento.id_externo || "",
      'tipo_movimiento': movimiento.es_exgracia != null && movimiento.es_exgracia != undefined ? "financiero_indemnizaciones" : "financiero_gastos"
    },
    params: {
      action: "generarReservaDesdePG",
    }
  });
  return resultado;
}
/*let monto = Math.abs(NumberSafe(movimiento["Valor OP"] || "0"));
let tipo = movimiento["Tipo"] || "";
tipo = tipo == "ANTICIPO" ? "PAGO PARCIAL" : tipo;
let tipoMovimiento = movimiento["es exgracia"] ? "INDEMNIZACION" : "GASTOS";
let arrayMontos = [{ monto, tipoMovimiento }];

if (tipo == "LIQUIDACION") {
  let montoIndemnizacion = getTotalReservas(
    "INDEMNIZACION",
    movimiento["cobertura"]
  );
  let montoGastos = getTotalReservas("GASTOS", movimiento["cobertura"]);
  arrayMontos = [];
  if (montoIndemnizacion > 0) {
    arrayMontos.push({
      monto: montoIndemnizacion,
      tipoMovimiento: "INDEMNIZACION",
    });
  }
  if (montoGastos > 0) {
    arrayMontos.push({ monto: montoGastos, tipoMovimiento: "GASTOS" });
  }
}
arrayMontos.forEach((montoActual, index) => {
  let aData = [
    { value: new Date().toISOString().slice(0, 19) },
    { value: movimiento["Cobertura"] || "-" },
    { value: -montoActual.monto },
    { value: "DECREMENTO AUTOMATICO" },
    { value: "DECREMENTO" },
    { value: movimiento["Estado"] || "EN ESPERA" },
    { value: movimiento["Usuario Generador"] || "-" },
    { value: movimiento["Usuario Aprobador"] || "-" },
    { value: new Date().toISOString().slice(0, 19) },
    { value: "Automático" },
    { value: "RA" + index + "/" + (movimiento["id"] || "-") },
    { value: movimiento["cobertura"] || "-" },
    { value: montoActual.tipoMovimiento },
  ];
  aData[14] = { value: "DECREMENTO " + tipo };
  aData[15] = { value: "Automático" };
  aData[16] = {
    value: getIncurridoActual(movimiento["cobertura"]) - montoActual.monto,
  };
  aData[17] = { value: movimiento["Estado"] || "POR APROBAR" };
  $("#grd_financiero_reservas").addRow(aData);
});
}*/

async function isPagoGastoValido() {
  let cobertura = $("#frm_pagos_cobertura").getValue();
  let beneficiarioId = $("#frm_pagos_beneficiario_id").getValue();
  if (!beneficiarioId) {
    return {
      valid: false,
      message: "No hemos podido encontrar al cliente con la identificación proporcionada.",
    }
  }
  /*let data = await getSeparatedData();
  let movimientos = data["coberturas"] || [];
  let movCObertura = movimientos[cobertura] || [];
  let movBeneficiario = movCObertura.filter((item) => item.grid == "INDEMNIZACION" && item.id_beneficiario == beneficiarioId);
  console.log(movBeneficiario, movCObertura, movimientos, cobertura, beneficiarioId);
  if (Object.keys(movBeneficiario).length > 0) {
    let $html = `<div style="font-size: 16px; color: #2167AE;">
      <p>Ya existe un registro similar para este beneficiario. <br>
      ¿Desea continuar?</p>
    </div>`;
    //Esperar medio segundo a que se limpire el modal
    await new Promise(resolve => setTimeout(resolve, 500));
    let result = await showModal({
      title: "Confirmar Orden Pago",
      content: $html,
      okButtonText: "Sí, continuar",
      cancelButtonText: "No, cancelar",
      okIcon: "far fa-check-circle",
      cancelIcon: "far fa-times-circle",
    });
    if (!result.confirmed) {
      return {
        valid: false,
        message: "No se ha confirmado la continuidad del trámite.",
      };
    }
  }*/
  return {
    valid: true,
    message: "",
  }
}

async function guardarPagoGasto() {

  async function subirPG(data) {
    const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";
    console.log("Subiendo pago/gasto:", data);
    let resultado = await getAsyncDatos({
      url: ruta,
      method: "POST",
      body: {
        'case_number': caseData?.APP_NUMBER,
        'id_case': taskData?.process_request_id,
        ...data
      },
      params: {
        action: "addPago",
      }
    });
    return resultado;
  }
  $("#frm_comentario").disableValidation();
  let errors1 = validarFormularioRequeridos();

  if (errors1.length > 0) {
    let campo = errors1[0] || errors2[0];
    showAlert({
      type: "error",
      message: "El campo '" + campo + "' es obligatorio.",
    });
    return;
  }
  if (!facturaSeleccionada) {
    let res = await showModal({
      title: "Atención",
      content: `<div style="font-size: 16px;color: #2167AE; padding: 10px;">No ha seleccionado una factura de la lista. \n
        ¿Desea continuar sin asociar una factura?</div>`,
      okButtonText: "Sí, continuar",
      cancelButtonText: "No, seleccionar factura",
      okIcon: "fa fa-check",
      cancelIcon: "fa fa-times",
    });
    if (!res.confirmed) {
      return;
    }
  }

  let validRes = await isPagoGastoValido();
  if (!validRes.valid) {
    showLoader(false);
    showAlert({
      type: "error",
      message: validRes.message,
    });
    return;
  }
  showLoader(true);
  let monto = NumberSafe($("#frm_pagos_valor").getValue() || "0");
  let tipo_pago = $("#frm_pagos_tipo").getValue() || "";

  //Para correo p5
  $("#frm_pagos_tipo_correo").setValue(tipo_pago === "LIQUIDACION" ? tipo_pago : "");
  let aData = {
    'cobertura_nombre': $("#frm_pagos_cobertura").getText(),
    'tipo_pago': $("#frm_pagos_tipo_pago").getValue(),
    'beneficiario': $("#frm_pagos_beneficiario").getValue(),
    'id_beneficiario': $("#frm_pagos_beneficiario_id").getValue(),
    'identificacion': $("#frm_pagos_beneficiario_identificacion").getValue(),
    'valor_op': monto,
    'estado': "EN ESPERA",
    'sucursal': caseData?.frm_ciudad_tramite || "",
    'usuario_generador': caseData?.tri_user_analista || "",
    'concepto': $("#frm_pagos_concepto").getValue(),
    'usuario_aprobador': caseData?.tri_user_analista || "",
    'comentario_aprobador': "Movimiento dentro del LOA del Usuario",
    'cobertura_codigo': $("#frm_pagos_cobertura").getValue(),
    'tipo': tipo_pago,
    'tipo_aprobacion': '',
    'orden_pago': '',
    'estado': 'POR APROBAR',
    'integracion': 'PENDIENTE',
    'es_exterior': $("#frm_pagos_esPagoExterior").getValue() == "SI",
    'datos_deducibles': getValuesDeducible(),
    'tipo_movimiento': window.tipoMovimiento == "GASTO" ? "financiero_gastos" : "financiero_indemnizaciones",
    'factura': getJsonValue(facturaSeleccionada),

  }
  if (window.tipoMovimiento !== "GASTO") {
    aData = {
      ...aData,
      'es_exgracia': $("#frm_pagos_esPagoExgracia").getValue() == "SI",
      'genera_nd': $("#frm_pagos_generaND").getValue() == "SI",
      'genera_exclusion': $("#frm_pagos_generaExclusion").getValue() == "SI",
      'genera_rasa': $("#frm_pagos_generaRasa").getValue() == "SI",
      'descontar_rasa': $("#frm_pagos_descontarRasa").getValue() == "SI",
      'valor_rasa': $("#frm_pagos_valorRasa").getValue(),
      'infraseguro': $("#frm_pagos_infraseguro").getValue(),
      'depreciacion': $("#frm_pagos_depreciacion").getValue(),
      'resumen': window.resumen
    }
  }
  let mayorIncurrido = await getMayorIncurrido(0 /*monto - getValuesDeducible().value_deducible*/, aData.cobertura_codigo);
  let res = await getUsuarioAprobador(
    window.tipoMovimiento,
    mayorIncurrido.mayorIncurrido
  );
  showLoader(false);
  if (!res || res.status == "error") {
    showModal({
      title: "No es posible guardar el pago/gasto",
      content: `<div style="font-size: 16px; color: #2167AE;">
        <p>No se pudieron obtener los datos del LOA, por lo tanto no se puede continuar con el trámite.</p>
      </div>`,
      okButtonText: "Aceptar",
      okIcon: "far fa-check-circle",
      cancelButtonText: "",
      cancelIcon: "",
    });
    return;
  }
  if (res /*&& !res.autoaprobacion*/) {
    let $html = `
    <div style="font-size: 16px; color: #2167AE;">
      <p>El trámite será enviado para la aprobación de ${res.aprobador_nombre}, conforme al nivel de autorización (LOA) establecido.<br> ¿Confirma que desea continuar con el trámite?</p>
    </div>`;

    let result = await showModal({
      title: "Confirmar Orden Pago",
      content: $html,
      okButtonText: "Sí, continuar",
      cancelButtonText: "No, cancelar",
      okIcon: "far fa-check-circle",
      cancelIcon: "far fa-times-circle",
    });

    if (result.confirmed) {
      aData.estado = "POR APROBAR";
      aData.integracion = "POR APROBAR";
      aData.tipo_aprobacion = "Manual";
      aData.comentario_aprobador = "";
      aData.usuario_aprobador = res.aprobador;

      showLoader(true);
      //asiganr aprobadores
      $("#tri_usuario_aprobador").setValue(res.aprobador || "");
      $("#array_aprobadores").setValue(JSON.stringify(res.aprobadores || []));
      let resultadoSubida = await subirPG(aData);
      showLoader(false);

      if (!resultadoSubida || typeof resultadoSubida === "string" || resultadoSubida.data?.success === false) {
        showAlert({
          type: "error",
          message: resultadoSubida.data?.message || "Error al guardar la reserva en el servicio. Intente nuevamente.",
        });
        return;
      }

      $("#frm_accion").setValue(
        window.tipoMovimiento == "GASTO" ? "GASTOS" : "INDEMNIZACION"
      );
      $("#frm_comentario").setValue("AUTODERIVACIÓN POR EXCESO DE LIMITE");
      $("#frm_id_movimientoFinanciero").setValue(resultadoSubida.data || "");
      $("#frm_valor_incurrido_aprobacion").setValue(mayorIncurrido.mayorIncurrido || "");
      activarGridControls("grd_casos_siniestro");
      showLoader(true);
      toggleValidationForm(false);
      $("form").first().trigger("submit");
    }
    return;
  }
}

async function editarPagoGasto() {

  async function updatePG(data) {
    const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

    let resultado = await getAsyncDatos({
      url: ruta,
      method: "POST",
      body: {
        'case_number': caseData?.APP_NUMBER,
        'id_case': taskData?.process_request_id,
        ...data
      },
      params: {
        action: "updatePG",
      }
    });
    return resultado;
  }
  $("#frm_comentario").disableValidation();
  let errors1 = validarFormularioRequeridos();

  if (errors1.length > 0) {
    let campo = errors1[0] || errors2[0];
    showAlert({
      type: "error",
      message: "El campo '" + campo + "' es obligatorio.",
    });
    return;
  }
  if (!facturaSeleccionada) {
    let res = await showModal({
      title: "Atención",
      content: `<div style="font-size: 16px;color: #2167AE; padding: 10px;">No ha seleccionado una factura de la lista. \n
        ¿Desea continuar sin asociar una factura?</div>`,
      okButtonText: "Sí, continuar",
      cancelButtonText: "No, seleccionar factura",
      okIcon: "fa fa-check",
      cancelIcon: "fa fa-times",
    });
    if (!res.confirmed) {
      return;
    }
  }
  let validRes = await isPagoGastoValido();
  if (!validRes.valid) {
    showLoader(false);
    showAlert({
      type: "error",
      message: validRes.message,
    });
    return;
  }
  showLoader(true);

  let monto = NumberSafe($("#frm_pagos_valor").getValue() || "0");
  let idGrid =
    window.tipoMovimiento === "GASTO"
      ? "grd_financiero_gastos"
      : "grd_financiero_indem";
  let oldData = window.currentEditData || {};
  if (!oldData || Object.keys(oldData).length == 0) {
    showAlert({
      type: "error",
      message: "No se pudo obtener la información de la reserva a editar.",
    });
    return;
  }
  console.log(oldData);
  let tipo_pago = $("#frm_pagos_tipo").getValue() || "";

  let aData = {
    'cobertura_nombre': $("#frm_pagos_cobertura").getText(),
    'tipo_pago': $("#frm_pagos_tipo_pago").getValue(),
    'beneficiario': $("#frm_pagos_beneficiario").getValue(),
    'id_beneficiario': $("#frm_pagos_beneficiario_id").getValue(),
    'identificacion': $("#frm_pagos_beneficiario_identificacion").getValue(),
    'valor_op': monto,
    'estado': "EN ESPERA",
    'sucursal': caseData?.frm_ciudad_tramite || "",
    'usuario_generador': caseData?.tri_user_analista || "",
    'concepto': $("#frm_pagos_concepto").getValue(),
    'usuario_aprobador': caseData?.tri_user_analista || "",
    'comentario_aprobador': "Movimiento dentro del LOA del Usuario",
    'cobertura_codigo': $("#frm_pagos_cobertura").getValue(),
    'tipo': tipo_pago,
    'tipo_aprobacion': '',
    'orden_pago': '',
    'estado': 'POR APROBAR',
    'integracion': 'PENDIENTE',
    'es_exterior': $("#frm_pagos_esPagoExterior").getValue() == "SI",
    'datos_deducibles': getValuesDeducible(),
    'tipo_movimiento': window.tipoMovimiento == "GASTO" ? "financiero_gastos" : "financiero_indemnizaciones",
    'factura': getJsonValue(facturaSeleccionada),
    'id_externo': oldData.id_externo || null
  };

  if (window.tipoMovimiento !== "GASTO") {
    aData = {
      ...aData,
      'es_exgracia': $("#frm_pagos_esPagoExgracia").getValue() == "SI",
      'genera_nd': $("#frm_pagos_generaND").getValue() == "SI",
      'genera_exclusion': $("#frm_pagos_generaExclusion").getValue() == "SI",
      'genera_rasa': $("#frm_pagos_generaRasa").getValue() == "SI",
      'descontar_rasa': $("#frm_pagos_descontarRasa").getValue() == "SI",
      'valor_rasa': $("#frm_pagos_valorRasa").getValue(),
      'infraseguro': $("#frm_pagos_infraseguro").getValue(),
      'depreciacion': $("#frm_pagos_depreciacion").getValue(),
      'resumen': window.resumen
    };
  }
  console.log("Datos del pago/gasto a guardar:", aData);
  let mayorIncurrido = await getMayorIncurrido(0 /*monto - getValuesDeducible().value_deducible*/, aData.cobertura_codigo);
  let res = await getUsuarioAprobador(
    window.tipoMovimiento,
    mayorIncurrido.mayorIncurrido
  );
  showLoader(false);
  if (!res || res.status == "error") {
    showModal({
      title: "No es posible guardar el pago/gasto",
      content: `<div style="font-size: 16px; color: #2167AE;">
        <p>No se pudieron obtener los datos del LOA, por lo tanto no se puede continuar con el trámite.</p>
      </div>`,
      okButtonText: "Aceptar",
      okIcon: "far fa-check-circle",
      cancelButtonText: "",
      cancelIcon: "",
    });
    return;
  }
  if (res && !res.autoaprobacion) {
    let $html = `
    <div style="font-size: 16px; color: #2167AE;">
      <p>El trámite será enviado para la aprobación de ${res.aprobador_nombre}, conforme al nivel de autorización (LOA) establecido.<br> ¿Confirma que desea continuar con el trámite?</p>
    </div>`;

    let result = await showModal({
      title: "Confirmar Orden Pago",
      content: $html,
      okButtonText: "Sí, continuar",
      cancelButtonText: "No, cancelar",
      okIcon: "far fa-check-circle",
      cancelIcon: "far fa-times-circle",
    });

    if (result.confirmed) {
      aData.estado = "POR APROBAR";
      aData.integracion = "POR APROBAR";
      aData.tipo_aprobacion = "Manual";
      aData.comentario_aprobador = "";
      aData.usuario_aprobador = res.aprobador;
      showLoader(false);
      //asiganr aprobadores
      $("#tri_usuario_aprobador").setValue(res.aprobador || "");
      $("#array_aprobadores").setValue(JSON.stringify(res.aprobadores || []));
      let resultadoSubida = await updatePG(aData);
      if (!resultadoSubida || typeof resultadoSubida === "string" || resultadoSubida.data?.success === false) {
        showAlert({
          type: "error",
          message: resultadoSubida.data?.message || "Error al guardar la reserva en el servicio. Intente nuevamente.",
        });
        return;
      }

      $("#frm_accion").setValue(
        window.tipoMovimiento == "GASTO" ? "GASTOS" : "INDEMNIZACION"
      );
      $("#frm_comentario").setValue("AUTODERIVACIÓN POR EXCESO DE LIMITE");
      $("#frm_valor_incurrido_aprobacion").setValue(mayorIncurrido.mayorIncurrido || "");
      $("#frm_id_movimientoFinanciero").setValue(resultadoSubida.data || "");
      activarGridControls("grd_casos_siniestro");
      showLoader(true);
      toggleValidationForm(false);
      $("form").first().trigger("submit");
    }
    return;
  }

}

function getFechaUltimoDocumento() {
  let docs = getObjectValueGrid("grd_docs_subidos");
  if (docs.length == 0) return "";
  docs = docs.filter(
    (item) =>
      item["gridDocumentos_Comentario"] &&
      item["gridDocumentos_Comentario"] != "Documento generado automaticamente" &&
      item["gridDocumentos_Comentario"] != "Documentos relacionados al Item aperturado"
  );
  let fechas = docs.map((item) => new Date(item["gridDocumentos_Fecha"] || ""));
  fechas.sort((a, b) => b - a);
  console.log("Fechas de documentos:", fechas);
  return fechas[0]?.toISOString() || "";
}

/**
 * Render financiero completo (incluye Gran Total).
 * data: array de coberturas con la estructura indicada más abajo.
 */
async function renderFinanciero() {
  window.fpaginas = window.fpaginas || {};
  let data = await getSeparatedData();
  //console.log("Datos separados para render financiero:", data);
  activarGridMovimientosSS();
  const container = document.getElementById("financiero-container");
  if (!container)
    throw new Error("No se encontró #financiero-container en el DOM");
  container.innerHTML = "";/*`<div
      id="financiero-loader"
      class="financiero-loader"
      style="display: none"
    >
      <div class="spinner-f"></div>
      <span>Cargando...</span>
    </div>`; // limpio todo y re-creo

  // Calcula gran totales agregando los totales por cobertura
  /*const gran = {
    reservas: { indemnizacion: 0, gasto: 0, recovery: 0 },
    pagos: { indemnizacion: 0, gasto: 0, recovery: 0 },
    incurrido: { total: 0 },
  };*/
  let coberturas = data["coberturas"] || [];
  let totales = data["totales"] || {};

  /*Object.values(coberturas).forEach((item) => {
    let incurrido = 0;
    let filas = item.items || [];
    filas.forEach((f) => {
      if (f.grid === "RESERVA") {
        if (f.tipo_movimiento == "INDEMNIZACION") {
          gran.reservas.indemnizacion += NumberSafe(f.valor);
        }
        if (f.tipo_movimiento == "GASTOS") {
          gran.reservas.gasto += NumberSafe(f.valor);
        }
        if (
          f.tipo_movimiento == "SALVAMENTO" ||
          f.tipo_movimiento == "SUBROGACION"
        ) {
          gran.reservas.recovery += NumberSafe(f.valor);
        }
      } else if (f.grid == "INDEMNIZACION") {
        gran.pagos.indemnizacion += NumberSafe(f.valor);
      } else if (f.grid == "GASTO") {
        gran.pagos.gasto += NumberSafe(f.valor);
      } else if (f.grid == "RECUPERO") {
        gran.pagos.recovery += NumberSafe(f.valor);
      }
      if (f.grid === "RESERVA") {
        if (
          f["tipo_movimiento"] != "SALVAMENTO" &&
          f["tipo_movimiento"] != "SUBROGACION" &&
          f["Estado"] != "RECHAZADO"
        )
          incurrido = NumberSafe(f.incurrido);
      } else {
        if (f["Estado"] != "RECHAZADO") incurrido = NumberSafe(f.incurrido);
      }
    });
    gran.incurrido.total += NumberSafe(incurrido);
  });*/
  const dividerCol = `<div style="
    display: flex;
    justify-content: center;
"><div class="divider-col"></div></div>`;

  // === Crear bloque Gran Total ===
  const granWrapper = document.createElement("div");
  granWrapper.classList.add("gran-total");

  // Construyo la estructura para que quede alineada con tus columnas: reservas | divider | pagos | divider | incurrido
  const granSection = document.createElement("div");
  granSection.classList.add("financiero-section");

  // Reservas (gran)
  const tablaGT = document.createElement("div");
  tablaGT.classList.add("tabla-financiera");
  tablaGT.innerHTML = `<div class="celda" style=" font-weight:bold; grid-column: span 2">Gran Total</div>
      <div class="celda" id="gran-reservas-indemnizacion">${formatNumber(
    totales.RINDEMNIZACION || -1
  )}</div>
      <div class="celda" id="gran-reservas-gasto">${formatNumber(
    totales.RGASTOS || -1
  )}</div>
      <div class="celda" id="gran-reservas-recovery">${formatNumber(
    totales.RRECUPERO || -1
  )}</div>
  `;
  tablaGT.innerHTML += dividerCol;
  tablaGT.innerHTML += `<div class="celda" id="gran-pagos-indemnizacion">${formatNumber(
    totales.INDEMNIZACION || -1
  )}</div>
      <div class="celda" id="gran-pagos-gasto">${formatNumber(
    totales.GASTOS || -1
  )}</div>
      <div class="celda" id="gran-pagos-recovery">${formatNumber(
    totales.RECUPERO || -1
  )}</div>
  `;
  tablaGT.innerHTML += dividerCol;

  tablaGT.innerHTML += `
     <div class="celda" id="gran-incurrido-total">${formatNumber(
    totales.INCURRIDO || -1
  )}</div>
  `;
  granSection.appendChild(tablaGT);

  granWrapper.appendChild(granSection);
  container.appendChild(granWrapper);

  // === Ahora creo cada cobertura una por una ===
  Object.entries(coberturas).forEach(([key, item]) => {

    const coberturaSection = document.createElement("div");
    coberturaSection.classList.add("financiero-cobertura");
    const cobInfo = getObjectValueGrid("grd_casos_siniestro").find(
      (c) => c["grd_casos_cobertura"] == key || c["id_subreclamo"] == key
    );
    // Título cobertura
    const title = document.createElement("span");
    title.innerHTML = cobInfo
      ? `<b>Caso: </b>${cobInfo.grd_casos_numero} - <b>Cobertura: </b>${cobInfo.grd_casos_cobertura_label} - <b>Clase: </b>${cobInfo.grd_casos_clase_label} - <b>Tipo: </b>${cobInfo.grd_casos_tipo_label} - <b>Tipo de daño: </b>${cobInfo.tipo_danio}`
      : "";
    coberturaSection.appendChild(title);

    // Sección con las 3 tablas
    const financieroSection = document.createElement("div");
    financieroSection.classList.add("financiero-section");

    const tablas = crearTablaUnica(item); //crearTablas(item || []);
    tablas.forEach((tabla) => {
      coberturaSection.appendChild(tabla);
    });
    const paginator = $("<div>")
      .attr("id", "pf-" + key);
    crearPaginador({
      totalElements: item.total,
      pageSize: item.page_size,
      id: "pf-" + key,
      currentPage: item.page || 1,
      forceRecreate: false,
      element: paginator,
      functionOnChange: async function (data) {
        window.fpaginas[key] = data.page;
        renderFinanciero();
      }
    });
    coberturaSection.appendChild(paginator.get(0));
    container.appendChild(coberturaSection);
  });

  $(".celda")
    .off("click")
    .on("click", function () {
      const grid = $(this).data("grid");
      const id = $(this).data("id");
      cargarDetalleMovimiento(grid, id);
    });
  //Efecto hover
  $(".celda")
    .off("mouseenter")
    .on("mouseenter", function () {
      const grid = $(this).data("grid");
      const id = $(this).data("id");
      $(".celda[data-grid='" + grid + "'][data-id='" + id + "']").css({
        cursor: "pointer",
        backgroundColor: "#f0f8ff",
      });
    });
  $(".celda")
    .off("mouseleave")
    .on("mouseleave", function () {
      const grid = $(this).data("grid");
      const id = $(this).data("id");
      $(".celda[data-grid='" + grid + "'][data-id='" + id + "']").css({
        cursor: "pointer",
        backgroundColor: "",
      });
    });
}


async function activarGridMovimientosSS() {
  const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

  let resultado = await getAsyncDatos({
    url: ruta,
    method: "POST",
    body: {
      'case_number': caseData?.APP_PARENT_NUMBER || caseData?.APP_NUMBER || ""
    },
    params: {
      action: "getRecuperosPorCobertura",
    }
  });
  const data = resultado.data || {};
  let siniestro = getObjectValueGrid("grd_casos_siniestro");
  siniestro = siniestro[0] || {};
  let mapeo = [
    { field: 'tipo' },
    {
      function: (row) =>
        (caseData?.ramo_bpm || "").replace(/-/g, " ").toUpperCase()
    },
    { field: 'cobertura_nombre' },
    {
      function: (row) => siniestro?.grd_casos_clase_label || ""
    },
    {
      function: (row) => siniestro?.grd_casos_tipo_label || ""
    },
    { field: 'valor' },
    {
      function: (row) => caseData.frm_siniestroFechaOcurrencia || ""
    },
    { field: 'fecha' },
    { field: 'fecha_aprobacion' }
  ];

  // Rellenar hasta el índice 12
  while (mapeo.length <= 21) {
    mapeo.push({ field: '' });
  }
  // Asignar id_externo al índice 12
  mapeo[21] = { field: 'id_externo' };
  llenarGridArray({
    list: data, gridId: "grd_mov_ss", mapeo: mapeo
  });
  makeGridSelectionable("grd_mov_ss", data);
  $("#grd_mov_ss").off("row-selected").on("row-selected", async function (e, rowData) {
    await renderFinanciero();
    let item = rowData.item || {};
    console.log("Fila seleccionada en Movimientos SS:", rowData);
    let data = await getAsyncDatos({
      url: "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php",
      method: "POST",
      body: {
        'case_number': caseData?.APP_PARENT_NUMBER || caseData?.APP_NUMBER || "",
        'id_movimiento': item.id,
        'grid': 'RECUPERO'
      },
      params: {
        action: "getDetalleMovimiento",
      }
    });
    console.log("Detalle movimiento seleccionado:", data);
    data = data.data || {};
    if (!data || !data.id) {
      showAlert({
        type: "error",
        message: "No se pudieron obtener los detalles del movimiento seleccionado.",
      });
      return;
    }
    mostrarDetalleMovimientoSS(data);
  });
  let $grid = $("#grd_mov_ss");

  $grid.find(".pmdynaform-grid-row").each(function (rowIndex) {
    let dato = data[rowIndex];
    if (!dato) return;

    let valor = (dato.integracion || "").trim();
    if (!valor) return;

    $(this)
      .find("[id*='grd_mvss_valRecupero'] .form-control span")
      .each(function () {
        let $span = $(this);

        $span.addClass("celda");

        $span.removeClass(function (i, className) {
          return (className.match(/f-\S+/g) || []).join(" ");
        });

        $span.addClass(
          "f-" + valor.toLowerCase().replace(/\s+/g, "-")
        );
      });
  });
}
/* ------------------ Helpers ------------------ */

async function getSeparatedData() {
  const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

  let resultado = await getAsyncDatos({
    url: ruta,
    method: "POST",
    body: {
      'case_number': caseData?.APP_PARENT_NUMBER || caseData?.APP_NUMBER || "",
      pages: window.fpaginas || {}
    },
    params: {
      action: "getMovimientosPorCobertura",
    }
  });
  return resultado.data || {};
}
async function getEstadosFinancieros() {
  const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

  let resultado = await getAsyncDatos({
    url: ruta,
    method: "POST",
    body: {
      'case_number': caseData?.APP_NUMBER || ""
    },
    params: {
      action: "getEstadoCoberturas",
    }
  });
  return resultado.data || {};
}
async function getMovimientosPendientes($cobertura) {
  const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

  let resultado = await getAsyncDatos({
    url: ruta,
    method: "POST",
    body: {
      'case_number': caseData?.APP_NUMBER || "",
      'only_pendientes': true,
      'cobertura': $cobertura || ""
    },
    params: {
      action: "getMovimientosFiltros",
    }
  });
  return resultado.data || {};
}

function formatNumber(n) {
  // formato simple con separador de miles (opcional)
  return NumberSafe(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function crearDivider() {
  const d = document.createElement("div");
  d.classList.add("divider");
  return d;
}

function crearTablaUnica(items) {
  const tablaHeaders = document.createElement("div");

  tablaHeaders.className = "tabla-financiera";

  // ------- TITULOS -------
  tablaHeaders.innerHTML += `<div style="grid-column: span 5" class="titulo">RESERVAS</div> <div></div>`;
  tablaHeaders.innerHTML += `<div style="grid-column: span 3" class="titulo">PAGOS</div> <div></div>`;
  tablaHeaders.innerHTML += `<div style="grid-column: span 1" class="titulo">INCURRIDO</div>`;

  // ------- ENCABEZADOS -------
  const headers = [
    "Movimiento",
    "Fecha",
    "Indemnización",
    "Gasto",
    "Recovery",
    "", // divider
    "Indemnización",
    "Gasto",
    "Recovery",
    "", // divider
    "Incurrido",
  ];

  // ------- TOTALES -------
  const totales = items.totales || {};
  const dividerCol = `<div style="
    display: flex;
    justify-content: center;
"><div class="divider-col"></div></div>`;

  headers.forEach((h, i) => {
    if (h === "") tablaHeaders.innerHTML += dividerCol;
    else tablaHeaders.innerHTML += `<div class="celda header">${h}</div>`;
  });
  //let mapContadores = {};
  const filas = items.items || [];
  const tablaBody = document.createElement("div");

  tablaBody.className = "tabla-financiera tf-body";
  // ------- FILAS -------
  filas.forEach((f) => {
    const esReserva = f.grid === "RESERVA";

    // totales
    if (esReserva) {
      /*if (f.tipo_movimiento === "INDEMNIZACION")
        totales.resIndem += NumberSafe(f.valor);
      if (f.tipo_movimiento === "GASTOS")
        totales.resGasto += NumberSafe(f.valor);
      if (["SALVAMENTO", "SUBROGACION"].includes(f.tipo_movimiento))
        totales.resReco += NumberSafe(f.valor);

      if (
        !["SALVAMENTO", "SUBROGACION"].includes(f.tipo_movimiento) &&
        f.estado !== "RECHAZADO"
      )
        totales.incurrido = NumberSafe(f.incurrido);
      console.log("Incurrido de esta cobertura:", totales.incurrido);
      $("#frm_total_incurrido_control").setValue(totales.incurrido);*/
    } else {
      //mapContadores[f.tipo] = (mapContadores[f.tipo] || 0) + 1;
      //if (f.estado !== "RECHAZADO") totales.incurrido = NumberSafe(f.incurrido);
    }
    /*if (f.grid === "INDEMNIZACION")
      totales.indem += NumberSafe(f.valor);
    if (f.grid === "GASTO")
      totales.gasto += NumberSafe(f.valor);
    if (f.grid === "RECUPERO")
      totales.reco += NumberSafe(f.valor);*/

    f.movimiento ||= esReserva
      ? f.movimiento_label + " - " + f.concepto || ""
      : f.tipo +
      " " +
      f.index_tipo +
      " - " +
      (f.beneficiario || "");

    //parsear movimiento a primeras letras mayusculas
    f.movimiento = f.movimiento
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

    const attributes = {
      "data-grid": f.grid,
      "data-id": f.id,
      "data-cobertura": f.cobertura_codigo || "",
    }
    const row = [
      {
        text: f.movimiento || "",
        setAttribute: attributes,
      },
      {
        text: formatDate(f.fecha || ""),
        setAttribute: attributes,
      },
      {
        text:
          f.tipo_movimiento === "INDEMNIZACION" ? formatNumber(f.valor) : "-",
        class: `f-${(f.integracion || "").toLowerCase().replace(" ", "-")}`,
        setAttribute: attributes,
      },
      {
        text: f.tipo_movimiento === "GASTOS" ? formatNumber(f.valor) : "-",
        class: `f-${(f.integracion || "").toLowerCase().replace(" ", "-")}`,
        setAttribute: attributes,
      },
      {
        text: ["SALVAMENTO", "SUBROGACION"].includes(f.tipo_movimiento)
          ? formatNumber(f.valor)
          : "-",
        class: `f-${(f.integracion || "").toLowerCase().replace(" ", "-")}`,
        setAttribute: attributes,
      },
      "DIVIDER",
      {
        text:
          f.grid === "INDEMNIZACION" ? formatNumber(f.valor) : "-",
        class: `f-${(f.integracion || "").toLowerCase().replace(" ", "-")}`,
        setAttribute: attributes,
      },
      {
        text:
          f.grid === "GASTO"
            ? formatNumber(f.valor)
            : "-",
        class: `f-${(f.integracion || "").toLowerCase().replace(" ", "-")}`,
        setAttribute: attributes,
      },
      {
        text:
          f.grid === "RECUPERO"
            ? formatNumber(f.valor)
            : "-",
        class: `f-${(f.integracion || "").toLowerCase().replace(" ", "-")}`,
        setAttribute: attributes,
      },
      "DIVIDER",
      { text: formatNumber(f.incurrido || 0) },
    ];

    row.forEach((col) => {
      if (col === "DIVIDER") {
        tablaBody.innerHTML += dividerCol;
      } else {
        tablaBody.innerHTML += `<div ${Object.entries(col.setAttribute || {})
          .map(([key, value]) => `${key}="${value}"`)
          .join(" ")} class="celda ${col.class || ""}" title="${col.text || ""
          }">${col.text || ""}</div>`;
      }
    });
  });
  //Fila total
  const totalRow = [
    "",
    "Totales",
    formatNumber(totales.RINDEMNIZACION),
    formatNumber(totales.RGASTOS),
    formatNumber(totales.RRECUPERO),
    "DIVIDER",
    formatNumber(totales.INDEMNIZACION),
    formatNumber(totales.GASTOS),
    formatNumber(totales.RECUPERO),
    "DIVIDER",
    formatNumber(totales.INCURRIDO),
  ];
  const tablaFooter = document.createElement("div");

  tablaFooter.className = "tabla-financiera";
  totalRow.forEach((col) => {
    if (col === "DIVIDER") {
      tablaFooter.innerHTML += dividerCol;
    } else {
      tablaFooter.innerHTML += `<div class="celda total">${col}</div>`;
    }
  });

  return [tablaHeaders, tablaBody, tablaFooter].map((el) => {
    const financieroSection = document.createElement("div");
    financieroSection.classList.add("financiero-section");
    financieroSection.appendChild(el);
    return financieroSection;
  });
}

function escapeHtml(text) {
  // prevención básica XSS si los datos vienen de fuentes externas
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Llamada a la función para renderizar
//validarReservasCoverturaCerrada();
renderFinanciero();

async function cargarDetalleMovimiento(gridId, id, sl = true) {
  showLoader(sl);
  await renderFinanciero();
  if (!gridId || !id) return;
  console.log(gridId, id);
  $("#financiero-detail-container").html("");
  $("#financiero-detail-container").hide();

  $(".celda").removeClass("selected");
  $(`.celda[data-grid="${gridId}"][data-id="${id}"]`).addClass("selected");
  let data = await getAsyncDatos({
    url: "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php",
    method: "POST",
    body: {
      'case_number': caseData?.APP_PARENT_NUMBER || caseData?.APP_NUMBER || "",
      'id_movimiento': id,
      'grid': gridId
    },
    params: {
      action: "getDetalleMovimiento",
    }
  });
  console.log("Detalle movimiento seleccionado:", data);
  data = data.data || {};
  if (!data || !data.id) {
    showAlert({
      type: "error",
      message: "No se pudieron obtener los detalles del movimiento seleccionado.",
    });
    return;
  }
  if (data.estado == "DEVUELTO") {
    showAlert({
      type: "warning",
      message:
        "El movimiento ha sido DEVUELTO.\n Por favor edite con los cambios necesarios.",
    });
    cargarFormularioEditarMovimiento(gridId, id);
    return;
  }

  let mapKeys = {
    RESERVA: "RESERVAS",
    INDEMNIZACION: "INDEMNIZACIONES",
    GASTO: "GASTOS",
    RECUPERO: "RECOVERY",
  };
  let key = mapKeys[gridId];
  let $htmlElement = await getHtmlMovimiento(mapTitulosFinanciero[key], data);
  $("#financiero-detail-container").append($htmlElement);
  $("#financiero-detail-container").show();
  scrollToElement("#financiero-detail-container");
  showLoader(false);
}

async function cargarFormularioEditarMovimiento(gridId, id) {
  let data = await getAsyncDatos({
    url: "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php",
    method: "POST",
    body: {
      'case_number': caseData?.APP_PARENT_NUMBER || caseData?.APP_NUMBER || "",
      'id_movimiento': id,
      'grid': gridId
    },
    params: {
      action: "getDetalleMovimiento",
    }
  });
  console.log("Detalle movimiento seleccionado:", data);
  data = data.data || {};
  if (!data || !data.id) {
    showAlert({
      type: "error",
      message: "No se pudieron obtener los detalles del movimiento seleccionado.",
    });
    return;
  }
  if (!data) return;
  if (gridId === "RESERVA") {
    cargarDatosReserva(data);
  } else if (
    gridId === "GASTO" ||
    gridId === "INDEMNIZACION"
  ) {
    cargarDatosPagoGasto(data);
  }
}

function validarResServicios() {
  const res = caseData?.res_servicios;
  if (!res) return;

  const appPrefix = "BPM/" + caseData?.APP_NUMBER + "/";

  const reservas = getFilas("grd_financiero_reservas", appPrefix);
  const pagos = getFilas("grd_financiero_indem", appPrefix);
  const gastos = getFilas("grd_financiero_gastos", appPrefix);
  const salvaSubr = getFilas("grd_mov_ss", appPrefix);
  const salvaSubrFinanciero = getFilas("grd_financiero_salvamento", appPrefix);

  procesarReservas(reservas, res);
  procesarPagosOGastos(pagos, res, {
    grid: "#grd_financiero_indem",
    colIntegrado: 33,
    colError: 34
  });
  procesarPagosOGastos(gastos, res, {
    grid: "#grd_financiero_gastos",
    colIntegrado: 25,
    colError: 26
  });
  procesarSalvamentoSubrogacion(salvaSubrFinanciero, res, true);
  procesarSalvamentoSubrogacion(salvaSubr, res);
  saveForm(null, "Movimientos actualizados");
  renderFinanciero();
}

/* ---------------- HELPERS ---------------- */

function getFilas(gridId, prefix) {
  return (getObjectValueGrid(gridId, true) || []).map((r, index) => ({ ...r, index }))
    .filter(r => r.id?.startsWith(prefix) || r.extra_field_3?.startsWith(prefix));
}

function procesarReservas(reservas, res) {
  reservas.forEach((r) => {
    const movimiento = res[r.id]?.response;
    if (!movimiento) return;

    const { totalAmount, id } = movimiento.data || {};
    const errorMsg = movimiento.message || "Error al validar reserva en servicios";

    console.log("Procesando reserva:", r.id, movimiento, r.index);
    if (id && totalAmount != null) {
      setGrid("#grd_financiero_reservas", r.index, {
        3: totalAmount,
        6: "AUTORIZADO",
        11: id,
        18: "INTEGRADO"
      });
    } else {
      setGrid("#grd_financiero_reservas", r.index, {
        6: "ERROR",
        18: "NO INTEGRADO",
        19: errorMsg
      });
    }
  });
}

function procesarSalvamentoSubrogacion(reservas, res, isFinanciero = false) {
  reservas.forEach((r) => {
    const movimiento = res[r.id]?.response || res[r.extra_field_3]?.response;
    if (!movimiento) return;

    const id = movimiento.data?.id || null;
    const idFacND = movimiento.data?.invoiceId || movimiento.data?.debitNoteId || null;
    const totalVal = movimiento.data?.totalValue || null;
    const errorMsg = movimiento.message || "Error al validar reserva en servicios";

    console.log("Procesando reserva:", r.id, movimiento, r.index, isFinanciero);
    if (id && idFacND && totalVal != null) {
      isFinanciero ? setGrid("#grd_financiero_salvamento", r.index, {
        6: "AUTORIZADO",
        12: id,
        16: "INTEGRADO"
      }) : setGrid("#grd_mov_ss", r.index, {
        22: id,
        20: "INTEGRADO",
        12: totalVal,
        26: idFacND
      });
    } else {
      if (isFinanciero) {
        $("#grd_financiero_salvamento").deleteRow(r.index + 1);
      } else setGrid("#grd_mov_ss", r.index, {
        20: "NO INTEGRADO",
        21: errorMsg
      });

    }
  });
}

function procesarPagosOGastos(items, res, config) {
  items.forEach((item) => {
    const movimiento = res[item.id]?.response;
    if (!movimiento) return;

    const { paymentOrderNumber, indemnizationId } = movimiento.data || {};
    const errorMsg = movimiento.message || "Error al validar pago en servicios";

    if (indemnizationId && paymentOrderNumber != null) {
      setGrid(config.grid, item.index, {
        7: "IMPRESA",
        16: indemnizationId,
        19: paymentOrderNumber,
        [config.colIntegrado]: "INTEGRADO"
      });
    } else {
      setGrid(config.grid, item.index, {
        7: "ERROR",
        [config.colIntegrado]: "NO INTEGRADO",
        [config.colError]: errorMsg
      });
    }

    actualizarReservasRelacionadas(item.id, indemnizationId);
  });
}

function actualizarReservasRelacionadas(pagoId, idPago) {
  const reservas = getObjectValueGrid("grd_financiero_reservas", true) || [];

  reservas.forEach((r, index) => {
    if (r.id?.startsWith("RA") && r.id.includes(pagoId)) {
      setGrid("#grd_financiero_reservas", index, {
        6: idPago ? "AUTORIZADO" : "ERROR",
        18: idPago ? "INTEGRADO" : "NO INTEGRADO"
      });
    }
  });
}

function cargarHtmlResumenRasa() {
  const derechoEmision = 0.45;
  const supBancos = 0.035;
  const segCampesino = 0.005;
  const IVA = 0.15;

  const datos = window.resumen.datosRasa;
  if (!datos) {
    return "<p>No hay datos para mostrar.</p>";
  }

  let isMinimo =
    NumberSafe(datos.resTotal).toFixed(2) <=
    NumberSafe(datos.minimoRasa).toFixed(2);

  const html = `
    <div style="font-family: Arial, sans-serif; color: rgb(85, 81, 81); padding: 10px;">
      <h3 style="color: #2167AE;">Detalle del cálculo de Rasa</h3>

      <table style="width: 100%; border-collapse: collapse; border: 1px solid transparent; table-layout: fixed;">
        <tr>
          <td style="width:70%;">Valor OP</td>
          <td style="width:30%; text-align:right;">${NumberSafe(datos.valor).toFixed(2)}</td>
        </tr>
        <tr>
          <td style="width:70%;">Días entre fechas</td>
          <td style="width:30%; text-align:right;">${NumberSafe(datos.diasDiferencia)}</td>
        </tr>
        <tr>
          <td style="width:70%;">Tasa de la póliza</td>
          <td style="width:30%; text-align:right;">${(NumberSafe(datos.tasaPoliza) * 100).toFixed(2)}</td>
        </tr>
        <tr>
          <td style="width:70%;">Rasa Neta</td>
          <td style="width:30%; text-align:right;">${NumberSafe(datos.rasaNeta).toFixed(2)}</td>
        </tr>
        <tr>
          <td style="width:70%;">Derecho de Emisión (${derechoEmision})</td>
          <td style="width:30%; text-align:right;">${NumberSafe(datos.derechoEmision).toFixed(2)}</td>
        </tr>
        <tr>
          <td style="width:70%;">Superintendencia de Bancos (${(supBancos * 100).toFixed(1)}%)</td>
          <td style="width:30%; text-align:right;">${NumberSafe(datos.superBancosValor).toFixed(2)}</td>
        </tr>
        <tr>
          <td style="width:70%;">Seguro Campesino (${(segCampesino * 100).toFixed(1)}%)</td>
          <td style="width:30%; text-align:right;">${NumberSafe(datos.segCampValor).toFixed(2)}</td>
        </tr>
        <tr>
          <td style="width:70%;">Subtotal</td>
          <td style="width:30%; text-align:right;">${NumberSafe(datos.subTotal).toFixed(2)}</td>
        </tr>
        <tr>
          <td style="width:70%;">IVA (${(IVA * 100).toFixed(0)}%)</td>
          <td style="width:30%; text-align:right;">${NumberSafe(datos.valorIVA).toFixed(2)}</td>
        </tr>
        <tr>
          <td style="width:70%; ${!isMinimo ? 'font-weight: bold;' : ''}">Total Rasa</td>
          <td style="width:30%; text-align:right; ${!isMinimo ? 'font-weight: bold;' : ''}">
            ${NumberSafe(datos.resTotal).toFixed(2)}
          </td>
        </tr>
      </table>

      <hr style="margin: 20px 0;">

      <table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
        <tr>
          <td style="width:70%; ${isMinimo ? 'font-weight: bold;' : ''}">Valor mínimo de Rasa</td>
          <td style="width:30%; text-align:right; ${isMinimo ? 'font-weight: bold;' : ''}">
            ${NumberSafe(datos.minimoRasa).toFixed(2)}
          </td>
        </tr>
      </table>
    </div>
  `;

  return html;
}
function cargarHtmlResumen() {
  const datos = window.resumen.datos;
  if (!datos) {
    return "<p>No hay datos para mostrar.</p>";
  }

  // Variables extraídas
  const resumenValor = NumberSafe(datos.resumenValor).toFixed(2);
  const resumenDeducible = NumberSafe(datos.resumenDeducible).toFixed(2);
  const resumenRasa = NumberSafe(datos.resumenRasa).toFixed(2);
  const depreciacion = NumberSafe(datos.depreciacion).toFixed(2);
  const infraseguro = NumberSafe(datos.infraseguro).toFixed(2);

  const valorIndemnizar = (resumenValor - resumenDeducible - resumenRasa - depreciacion - infraseguro).toFixed(2);

  const anticipos = NumberSafe(datos.anticipos).toFixed(2);
  const salvamentos = NumberSafe(datos.salvamentos).toFixed(2);
  const otrosDescuentos = NumberSafe(0).toFixed(2);

  const totalPagar = (valorIndemnizar - anticipos - salvamentos - otrosDescuentos).toFixed(2);

  const html = `
    <div style="font-family: Arial, sans-serif; color: rgb(85, 81, 81); margin-bottom: 20px; padding: 10px;">
      <h3 style="color: #2167AE;">Resumen Financiero</h3>

      <table style="width: 100%; border-collapse: collapse; border: 1px solid transparent; table-layout: fixed;">
        <tr>
          <td style="width:70%;">Valor del Reclamo</td>
          <td style="width:30%; text-align:right;">${resumenValor}</td>
        </tr>
        <tr>
          <td style="width:70%;">(-) Deducible</td>
          <td style="width:30%; text-align:right;">${resumenDeducible}</td>
        </tr>
        <tr>
          <td style="width:70%;">(-) RASA</td>
          <td style="width:30%; text-align:right;">${resumenRasa}</td>
        </tr>
        <tr>
          <td style="width:70%;">(-) Depreciación</td>
          <td style="width:30%; text-align:right;">${depreciacion}</td>
        </tr>
        <tr>
          <td style="width:70%;">(-) Infraseguro</td>
          <td style="width:30%; text-align:right;">${infraseguro}</td>
        </tr>
      </table>

      <hr style="margin: 20px 0;">

      <table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
        <tr>
          <td style="width:70%;">Valor a Indemnizar</td>
          <td style="width:30%; text-align:right;">${valorIndemnizar}</td>
        </tr>
      </table>

      <hr style="margin: 20px 0;">

      <table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
        <tr>
          <td style="width:70%;">(-) Anticipos</td>
          <td style="width:30%; text-align:right;">${anticipos}</td>
        </tr>
        <tr>
          <td style="width:70%;">(-) Salvamentos</td>
          <td style="width:30%; text-align:right;">${salvamentos}</td>
        </tr>
        <tr>
          <td style="width:70%;">(-) Otros descuentos</td>
          <td style="width:30%; text-align:right;">${otrosDescuentos}</td>
        </tr>
      </table>

      <hr style="margin: 20px 0;">

      <table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
        <tr>
          <td style="width:70%;">Total a Pagar</td>
          <td style="width:30%; text-align:right;">${totalPagar}</td>
        </tr>
      </table>
    </div>
  `;

  return html;
}