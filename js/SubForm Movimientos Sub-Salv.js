$("#btn_agr_movSS")
  .find("button")
  .addClass("glyphicon glyphicon-plus glyphicon");

$("#btn_agr_movSS")
  .find("button")
  .on("click", function () {

    cargarCasosParaSS();
  });

$(document).ready(function () {
  let element_id = taskData?.element_id || "";
  if (!['node_4062', 'node_3929'].includes(element_id)) {
    deleteField("#btn_agr_movSS");
    editColSpan("#pnlEstadosMovSubSal", 6);
  }
});
ocultarColumnas("grd_mov_ss", Array.from({ length: 10 }, (_, i) => i + 10));//de la 10 a la 19

async function guardarSubrogacionSalvamento() {
  async function subirRecovery(data) {
    const ruta = "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php";

    let resultado = await getAsyncDatos({
      url: ruta,
      method: "POST",
      body: {
        'case_number': caseData?.APP_PARENT_NUMBER || caseData?.APP_NUMBER,
        'id_case': taskData?.process_request_id,
        ...data
      },
      params: {
        action: "addRecupero",
      }
    });
    return resultado;
  }

  /*if (!(await isLastSSState("FACTURADO"))) {
    showAlert({
      type: "warning",
      message: "El último movimiento registrado debe estar en estado 'Facturado' para agregar un nuevo movimiento.",
    });
    return;
  }*/
  /*let ids = getObjectValueGrid("grd_mov_ss")?.map(
    (item) => item["grd_mvss_id"]
  );
  let uuid = generarIDUnico(5, ids);*/

  $("#frm_comentario").disableValidation();
  let etiquetas = validarFormularioRequeridos();
  if (etiquetas.length > 0) {
    showAlert({
      type: "warning",
      message: "El campo '" + etiquetas[0] + "' es obligatorio.",
    })
    return;
  }
  let datos = getDatosForm("89276830669681e49312234044401379");
  console.log("Datos a guardar:", datos);
  const isSalvamento = datos?.frm_ingSS_tipo == "salvamento";
  /*let prefijo = datos?.frm_ingSS_tipo == "salvamento" ? "SAL" : "SUB";
  let idUnico = `BPM/${caseData?.APP_NUMBER}/${caseData?.tri_caso_core_num}/${prefijo}${uuid}`;
  if (!datos?.frm_ingSS_cliente || !datos?.frm_ingSS_cliente_id) {
    showAlert({
      type: "warning",
      message: "Debe seleccionar un cliente válido.",
    });
    return;
  }*/
  /*let guardado = await saveForm("50928064369682172d0ccf3097440488", null);
  if (!guardado) return;
  let siniestro = getObjectValueGrid("grd_casos_siniestro")?.find(
    (item) => item["id_subreclamo"] == datos?.frm_ingSS_cobertura
  );*/
  const esGanadora = (datos?.frm_ingSS_ofertaGanadora || "") == "SI";
  let aData = {
    tipo: datos?.frm_ingSS_tipo_label || "",
    cobertura_nombre: datos?.frm_ingSS_cobertura_label || "",
    cobertura_codigo: datos?.frm_ingSS_cobertura || "",
    valor: datos?.frm_ingSS_valorRecupero || "",
    fecha_aprobacion: taskData?.element_id == "node_3929" ? (caseData?.frm_subrogacion_fechaAprobacion || "") : (caseData?.tri_salvamento_fechaAprobacion || ""),
    sucursal: datos?.frm_ingSS_sucursal_label || "",
    sucursal_id: datos?.frm_ingSS_sucursal || "",
    cantidad: datos?.frm_ingSS_cantidad || "",
    valor_total: datos?.frm_ingSS_valorFinal || "",
    ubicacion: datos?.frm_ingSS_ubicacion || "",
    descripcion: datos?.frm_ingSS_descripcion || "",
    identificacion: datos?.frm_ingSS_identificacion || "",
    cliente_id: datos?.frm_ingSS_cliente_id || "",
    cliente: datos?.frm_ingSS_cliente || "",
    point_sel: datos?.frm_ingSS_puntoVenta || "",
    chatarra: (!esGanadora || (datos?.frm_ingSS_tipoDocCartera || "") == "RECIBO CAJA RECUPERO") ? "" : datos?.frm_ingSS_chatarra_label || "",
    tipo_cartera: !esGanadora ? 'RECIBO CAJA RECUPERO' : datos?.frm_ingSS_tipoDocCartera || "",
    es_ganadora: esGanadora ? 'SI' : 'NO',
    observacion: datos?.frm_ingSS_observacion || "",
    usuario_generador: taskData?.element_id == "node_3929" ? (caseData?.frm_aprovSub_usrGenerador || "") : (caseData?.tri_salvamento_usrGenerador || ""),
    usuario_aprobador: taskData?.element_id == "node_3929" ? (caseData?.tri_aprobador_subrogacion_label || "") : (caseData?.tri_salvamento_usrGenerador || ""),
    tipo_aprobacion: taskData?.element_id == "node_3929" ? "Manual" : "Automático",
    comentario_aprobador: taskData?.element_id == "node_3929" ? (caseData?.tri_subrogacion_comentarioCierre || "") : (caseData?.tri_salvamento_comentario || "")
  }
  showLoader(true);
  const usuario_encargado = isSalvamento ? caseData?.usuario_salvamento : caseData?.usuario_sub;
  let mayorIncurrido = await getMayorIncurrido(0, caseData.tri_response_core.data.subClaimId);
  let res = await getUsuarioAprobador(
    "RECOVERIES (ABANDONO E INGRESO)",
    mayorIncurrido.mayorIncurrido,
    usuario_encargado
  );
  if (!res) {
    return "No se encontraron reglas";
  }
  showLoader(false);
  if (res && !res.autoaprobacion) {
    let $html = `
    <div style="font-size: 16px; color: #2167AE;">
      <p>El trámite será enviado para la aprobación de ${res.aprobador_nombre}, conforme al nivel de autorización (LOA) establecido.<br> ¿Confirma que desea continuar con el trámite?</p>
    </div>`;

    let result = await showModal({
      title: "Confirmar",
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
      $("#frm_aprovador_financiero_ss").setValue(res.aprobador || "");
      $("#array_aprobadores_ss").setValue(JSON.stringify(res.aprobadores || []));
      let resultadoSubida = await subirRecovery(aData);
      showLoader(false);

      if (!resultadoSubida || typeof resultadoSubida === "string" || resultadoSubida.data?.success === false) {
        showAlert({
          type: "error",
          message: resultadoSubida.data?.message || "Error al guardar la reserva en el servicio. Intente nuevamente.",
        });
        return;
      }

      $("#frm_accion").setValue("APROBACION");
      $("#frm_comentario").setValue("AUTODERIVACIÓN DE " + (isSalvamento ? 'SALVAMENTO' : 'SUBROGACION') + " POR EXCESO DE LIMITE");
      $("#frm_id_movimientoFinanciero").setValue(resultadoSubida.data || "");
      showLoader(true);
      toggleValidationForm(false);
      $("form").first().trigger("submit");
    }
    return;
  }
  let resultadoSubida = await subirRecovery(aData);
  if (!resultadoSubida || resultadoSubida.data?.success === false) {
    showAlert({
      type: "error",
      message: resultadoSubida.data?.message || "Error al guardar la reserva en el servicio. Intente nuevamente.",
    });
    return;
  }
  /*$("#grd_mov_ss").addRow([
    {
      value: datos?.frm_ingSS_tipo_label || "",
    },
    {
      value: (caseData?.ramo_bpm || "")?.replace(/-/g, " ").toUpperCase(),//Quitar los - por espacios, y hacer mayusculas
    },
    {
      value: datos?.frm_ingSS_cobertura_label || "",
    },
    {
      value: siniestro?.grd_casos_clase_label || "",
    },
    {
      value: siniestro?.grd_casos_tipo_label || "",
    },
    {
      value: datos?.frm_ingSS_valorRecupero || "",
    },
    {
      value: caseData?.datosGenerales_fechaOcurrencia || "",
    },
    {
      value: datos?.frm_ingSS_fecha || "",
    },
    {
      value: taskData?.element_id == "node_3929" ? (caseData?.frm_subrogacion_fechaAprobacion || "") : (caseData?.tri_salvamento_fechaAprobacion || ""),
    },
    {
      value: datos?.frm_ingSS_sucursal_label || "",
    },
    {
      value: datos?.frm_ingSS_cantidad || "",
    },
    {
      value: datos?.frm_ingSS_valorFinal || "",
    },
    {
      value: datos?.frm_ingSS_ubicacion || "",
    },
    {
      value: datos?.frm_ingSS_descripcion || "",
    },
    {
      value: datos?.frm_ingSS_identificacion || "",
    },
    {
      value: datos?.frm_ingSS_cliente || "",
    },
    {
      value: datos?.frm_ingSS_puntoVenta || "",
    },
    {
      value: datos?.frm_ingSS_cliente_id || "",
    },
    {
      value: datos?.frm_ingSS_chatarra_label || "",
    },
    {
      value: 'pendiente'
    },
    {
      value: '',
    },
    {
      value: idUnico,
    },
    {
      value: datos?.frm_ingSS_cobertura || "",
    },
    {
      value: datos?.frm_ingSS_sucursal || "",
    },
    {
      value: datos?.frm_ingSS_observacion || "",
    }

  ]);*/
  aData.id_externo = resultadoSubida.data;
  let guardadoSS = await guardarSSEnServicio(aData);
  if (guardadoSS) {
    toggleLabelsWithForms("#subIngresoSS", false, true);
  } else {

  }
  renderFinanciero();
}


/*async function guardarSSFinanciero(datos, idUnico) {
  let aData = [
    {
      value: new Date().toISOString().slice(0, 19) || "",
    },
    {
      value: datos?.grd_mvss_cobertura || "",
    },
    {
      value: datos?.grd_mvss_cliente || "",
    },
    {
      value: datos?.grd_mvss_identificacion || "",
    },
    {
      value: datos?.grd_mvss_valRecupero || "",
    },
    {
      value: "PENDIENTE",
    },
    {
      value: datos?.grd_mvss_sucursal || "",
    },
    {
      value: taskData?.element_id == "node_3929" ? (caseData?.frm_aprovSub_usrGenerador || "") : (caseData?.tri_salvamento_usrGenerador || ""),
    },
    {
      value: taskData?.element_id == "node_3929" ? (caseData?.tri_aprobador_subrogacion_label || "") : (caseData?.tri_salvamento_usrGenerador || ""),
    },
    {
      value: taskData?.element_id == "node_3929" ? (caseData?.tri_subrogacion_fechaCierre || "") : (caseData?.tri_salvamento_fechaGeneracion || ""),
    },
    {
      value: taskData?.element_id == "node_3929" ? (caseData?.tri_subrogacion_comentarioCierre || "") : (caseData?.tri_salvamento_comentario || ""),
    },
    {
      value: idUnico || "",
    },
    {
      value: datos?.grd_mvss_cobertura_id || "",
    },
    {
      value: taskData?.element_id == "node_3929" ? "Manual" : "Automático",
    },
    {
      value: getIncurridoActual(datos?.grd_mvss_cobertura_id)
    },
    {
      value: "PENDIENTE",
    },
    {
      value: "",
    },
    {
      value: datos?.grd_mvss_tipo || "",
    }
  ];
  $("#grd_financiero_salvamento").addRow(aData);
  await saveForm(null, "Movimiento financiero guardado correctamente.");
  renderFinanciero();
}*/
//activarGridMovimientosSS();

async function mostrarDetalleMovimientoSS(array) {

  let idMovimiento = array.id_externo;
  let movi = {};
  const container = document.createElement("div");
  const documentos = {};
  const endorsement = caseData?.frm_item_seleccionado?.endorsementItemId; // 20804650840921;
  const urlBase =
    "/sysworkflow/es/3zurich/beesmartec/services/claims/portal/includes/global/externo-services/business.php?endorsement=" +
    endorsement +
    "&opcion=preview&";
  let map = {
    "": {
      "Ubicación": "ubicacion",
      "Sucursal": "sucursal",
      "Descripción": "descripcion",
      "Cliente": "cliente",
      "Identificación": "identificacion",
      "Estado": "estado"
      //"Oferta Ganadora": "grd_mvss_oferGanadora"
    }
  };

  /*if (array["grd_mvss_oferGanadora"]?.toLowerCase() == "si")
    map[""]["Tipo Documento"] = "grd_mvss_tipoDocCartera";*/
  if (array.tipo != "Subrogación")
    map[""]["Chatarra"] = "chatarra";

  map[""]["Valor Total"] = "valor_total";
  map[""]["Integracion"] = (array, movi) => (array["integracion"] || "").toUpperCase();
  map['Aprobación'] = {
    'Comentario Aprobador': 'comentario_aprobador',
    'Aprobador': 'usuario_aprobador'
  };
  container.classList.add("modal-grid");
  container.style.display = "grid";
  container.style.gridTemplateColumns = "1fr 1fr"; // Dos columnas de igual ancho
  container.style.gap = "15px"; // Espacio entre filas y columnas
  container.style.padding = "0 2%";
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
  const isReload = (getValueByPath(array, "integracion") || "").toLowerCase() == "no integrado";
  const isDelete = isReload || (getValueByPath(array, "estado") || "").toLowerCase() == "rechazado";
  if (isReload) {
    map[""]["Mensaje de Error"] = () =>
      array.error ||
      "Error de servicio, contactar con el equipo de mesa de ayuda";
    const botonReload = document.createElement("button");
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
    botonReload.onclick = async () => {
      console.log("Reintentando integración para:", array);
      let guardadoSS = await guardarSSEnServicio(array);
      if (!guardadoSS) {
        return;
      } else {
        $("#modalCancel").click();
        /*let pos = findInGrid2({
          gridId: "grd_mov_ss",
          callback: (item) => item["grd_mvss_id"] === array["grd_mvss_id"],
        })?.index ?? -1;
        if (pos >= 0) {
          $("#grd_mov_ss").setValue("PENDIENTE", pos + 1, 20);
        }*/
        /*await saveForm("50928064369682172d0ccf3097440488", "Movimiento guardado correctamente.");
        await guardarSSFinanciero(array, array["grd_mvss_id"]);*/
        renderFinanciero();
      }
      // activarGridMovimientosSS();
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

    botonReloadContainer.appendChild(botonReload);
  }

  if (isDelete) {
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
    botonEliminar.onclick = async () => {
      console.log("Eliminando movimiento financiero para:", array);
      setTimeout(async () => {
        eliminarMovimientoFinanciero(array);
      }, 500);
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
        aElement.target = "_blank";
        item.appendChild(aElement);
        item.appendChild(titleElement);
        documentsContainer.appendChild(item);
      }
      container.appendChild(documentsContainer);
    }
    let datosFactura = {};
    if (seccion === "Factura") {
      datosFactura = getJsonValue(array.Factura || "{}") || {};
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
      item.style.display = "flex";
      item.style.flexDirection = "column";
      item.style.gridTemplateRows = "repeat(2, 1fr)";
      item.style.gap = "15px";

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
      let titulosAccion = ["Concepto"];

      if (seccion === "Factura" && titulosAccion.includes(titulo)) {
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

      item.appendChild(titleElement);
      item.appendChild(valueElement);
      container.appendChild(item);
    }
  }
  let tipoMayus = (array["tipo"] || "").charAt(0).toUpperCase() + (array["tipo"] || "").slice(1).toLowerCase();
  showModal({
    title: `Detalles - ${tipoMayus}`,//Capotalizar primera letra
    content: container,
    okButtonText: "Cerrar",
    okIcon: "far fa-check-circle",
    cancelButtonText: "",
    cancelIcon: "",
  });
}


async function guardarSSEnServicio(aData) {
  console.log("Guardando en servicio con datos:", aData);
  showLoader(true);
  let res = await getAsyncDatos({
    method: "POST",
    body: {
      options: {
        usuario_ss: caseData?.tri_current_user_form || "",
        entityId: aData.cliente_id || "",
        type: aData.tipo == "Salvamento" ? "Salvamento" : "Subrogacion", // INCREMENTO, DECREMENTO
        id_claim: aData.cobertura_codigo, // caseData?.tri_response_core?.data?.id || "",
        branchId: aData.sucursal_id || "",
        salesPointId: aData.point_sel,
        quantity: parseInt(aData.cantidad) || 0,
        estimatedValue: Math.abs(parseFloat(aData.valor)) || 0,
        location: aData.ubicacion || "",
        description: aData.descripcion || "",
        isScrap: (aData.chatarra || "").toLowerCase().trim() == "si (5%)" ? 'S' : 'N',
        reference: aData.id_externo || "",
        observation: aData.observacion || "",
        portfolioDocumentType: aData.tipo_cartera || "",
        isWinner: aData.es_ganadora || "",
        //id_subreclamo: '', // Solo para APERTURAR, REAPERTURAR, ANULAR
      },
      opcion: "administrarSalvamentoSubrogacion",
    },
  });
  showLoader(false);
  console.log("Respuesta de administrarSalvamentoSubrogacion:", res);
  if (!res || res.error) {
    showAlert({
      type: "error",
      message: res.error || "Error al crear reserva",
    });
    /*$("#grd_financiero_reservas").setValue(
      "NO INTEGRADO",
      $("#grd_financiero_reservas").getValue().length,
      18
    );*/
    let sendData = {
      ...aData,
      integracion: "NO INTEGRADO",
      estado: "ERROR",
      error: res.error || "Error al crear reserva",
    }
    let resultado = await getAsyncDatos({
      url: '/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/financiero/financiero.php',
      method: "POST",
      body: {
        ...sendData
      },
      params: {
        action: "updateRecupero",
      }
    });
    return false;
  }
  renderFinanciero();
  return true;
}

async function buscarSSEnServicio(id) {
  showLoader(true);
  let historicoDetail = await consultarInfoClaims(caseData.tri_caso_core_num || "");
  if (typeof historicoDetail === "string") {
    showAlert({
      type: "error",
      message:
        "Error en el servicio de 'Historicos'. No se pudieron obtener los detalles del movimiento financiero.",
    });
    return null;
  }
  showLoader(false);
  console.log("Buscando ss con ID:", id, historicoDetail);

  const items = historicoDetail || [];

  return (
    items.find(
      (item) => item.salvageId === id
    ) || null
  );
}

async function isLastSSState(state) {
  let movimientos = getObjectValueGrid("grd_mov_ss") || [];
  if (movimientos.length === 0) return true;
  let ultimoMovimiento = movimientos[movimientos.length - 1];
  let ultimoMoviemintoInfo = await buscarSSEnServicio(ultimoMovimiento?.grd_mvss_id);
  return (ultimoMoviemintoInfo?.salvageState || "").toLowerCase() === state.toLowerCase();
}