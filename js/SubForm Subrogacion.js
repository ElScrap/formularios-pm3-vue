function changeSubrogacion() {
    //node_3691 abogado subrogacion
    //node_3866 llenar info recupero
    let haySubrogacion = $("#frm_subrogacion_requiere").getValue() == "SI";
    let esInterna = ($("#frm_subrogacion_tipo").getValue() || []).includes("interna");
    let esAbogado = ($("#frm_subrogacion_tipo").getValue() || []).includes("extrajudicial") || ($("#frm_subrogacion_tipo").getValue() || []).includes("judicial");

    toggleVisibility("#frm_subrogacion_tipo", haySubrogacion);
    toggleVisibility(["#frm_subrogacion_abogado_empresa"], esAbogado && haySubrogacion);
    toggleVisibility("#frm_subrogacion_compania", ($("#frm_subrogacion_tipo").getValue() || []).includes("compania") && haySubrogacion);
    toggleVisibility("#frm_subrogacion_valorRecupero", $("#frm_subrogacion_tipo_gestion").getValue() == "recupero" && haySubrogacion);
    toggleVisibility(["#btn_sub_rechazar", "#btn_sub_aceptar", "#frm_subrogacion_informe", "#frm_subrogacion_comprobante", "#btn_guardar_subrogacion"], false);


    if (taskData?.element_id == "node_3603") {//Subrogacion
        toggleVisibility(["#frm_subrogacion_tipo_gestion"], (esInterna && haySubrogacion));
        toggleVisibility(["#frm_subrogacion_informe"], (esInterna && haySubrogacion && $("#frm_subrogacion_tipo_gestion").getValue() == "recupero"));
        toggleVisibility("#frm_subrogacion_valorRecupero", $("#frm_subrogacion_tipo_gestion").getValue() == "recupero" && haySubrogacion && esInterna);
        toggleVisibility(["#frm_subrogacion_fechaGeneracion", "#frm_subrogacion_fechaAprobacion", "#frm_subrogacion_serecupero", "#frm_subrogacion_valorRealRecupero"], false);
        toggleVisibility(["#btn_guardar_subrogacion"], true);
    }
    if (taskData?.element_id == "node_3929") {//Ingreso Subrogaciones
        toggleVisibility(["#frm_subrogacion_fechaGeneracion", "#frm_subrogacion_fechaAprobacion", "#frm_subrogacion_tipo_gestion"], true);
        toggleVisibility(["#frm_subrogacion_comprobante", "#btn_guardar_subrogacion"], false);
    }
    if (taskData?.element_id == "node_3691") {// Abogado Subrogacion
        let casoAceptado = $("#frm_subrogacion_casoAceptado").getValue() == "SI";
        disableField(["#frm_subrogacion_requiere", "#frm_subrogacion_tipo", "#frm_subrogacion_compania", "#frm_subrogacion_abogado_empresa"], true);
        toggleVisibility(["#frm_subrogacion_tipo_gestion", "#frm_subrogacion_informe", "#btn_guardar_subrogacion", ""], casoAceptado);
        toggleVisibility(["#btn_sub_rechazar", "#btn_sub_aceptar"], !casoAceptado);
        toggleVisibility(["#frm_subrogacion_fechaGeneracion", "#frm_subrogacion_fechaAprobacion"], false);
        if (casoAceptado) {
            toggleVisibility(["#frm_subrogacion_fechaGeneracion", "#frm_subrogacion_fechaAprobacion", "#frm_subrogacion_serecupero", "#frm_subrogacion_valorRealRecupero"], false);
            //toggleVisibility("#frm_subrogacion_serecupero", $("#frm_subrogacion_tipo_gestion").getValue() == "recupero");
            //toggleVisibility(["#frm_subrogacion_valorRealRecupero", "#frm_subrogacion_comprobante"], $("#frm_subrogacion_tipo_gestion").getValue() == "recupero" && $("#frm_subrogacion_serecupero").getValue() == "SI");
        } else {
            toggleVisibility(["#frm_subrogacion_serecupero", "#frm_subrogacion_valorRealRecupero", "#frm_subrogacion_comprobante"], false);
        }
    }
    if (taskData?.element_id == "node_3866") {//Llenar info recupero
        toggleVisibility(["#frm_subrogacion_serecupero", "#frm_subrogacion_informe"], $("#frm_subrogacion_tipo_gestion").getValue() == "recupero");
        toggleVisibility(["#frm_subrogacion_valorRealRecupero", "#frm_subrogacion_comprobante"], $("#frm_subrogacion_tipo_gestion").getValue() == "recupero");
        disableField(["#frm_subrogacion_requiere", "#frm_subrogacion_tipo", "#frm_subrogacion_compania", "#frm_subrogacion_abogado_empresa", "#frm_subrogacion_tipo_gestion", "#frm_subrogacion_valorRecupero"], true);
        toggleVisibility(["#frm_subrogacion_tipo_gestion", "#btn_guardar_subrogacion"], true);
        toggleVisibility(["#frm_subrogacion_fechaGeneracion", "#frm_subrogacion_fechaAprobacion"], false);
    }
    toggleVisibility(["#frm_subrogacion_serecupero", "#frm_subrogacion_valorRealRecupero"], false);
}


$("#98080909969680d93203f12066589525").on("change", function () {
    changeSubrogacion();
});

$("#frm_subrogacion_tipo").setOnchange(function (newValue, oldValue) {
    let esInterna = newValue.includes("interna");
    let esAbogado = newValue.includes("extrajudicial") || newValue.includes("judicial");
    if (esInterna && esAbogado) {
        showAlert({
            type: "warning",
            message: "Si selecciona 'Interna' no puede seleccionar 'Extrajudicial' o 'Judicial' al mismo tiempo.",
        });
        $("#frm_subrogacion_tipo").setValue(getJsonValue(oldValue) || []);
    }
});

document.querySelectorAll("#frm_subrogacion_comprobante button, #frm_subrogacion_informe button").forEach((btn) => {
    btn.textContent = "";
    btn.title = "Adjuntar Documento";
});

async function validarTipoSubrgacion() {
    if ($("#frm_subrogacion_requiere").getValue() != "SI") {
        return true;
    }
    let esInterna = ($("#frm_subrogacion_tipo").getValue() || []).includes("interna");
    let esAbogado = ($("#frm_subrogacion_tipo").getValue() || []).includes("extrajudicial") || ($("#frm_subrogacion_tipo").getValue() || []).includes("judicial");
    if (!esInterna && !esAbogado) {
        showAlert({
            type: "warning",
            message: "Debe seleccionar al menos 'Interna' o 'Extrajudicial/Judicial' como tipo de subrogación.",
        });
        return false;
    }
    if (esInterna && taskData?.element_id == "node_3603") {//Tarea inicial
        let tri_requiere_aprobacion = "NO";
        showLoader(true);
        let mayorIncurrido = await getMayorIncurrido(0, caseData.tri_response_core.data.subClaimId);
        let res = await getUsuarioAprobador(
            "RECOVERIES (ABANDONO E INGRESO)",
            mayorIncurrido.mayorIncurrido,
            caseData?.usuario_sub || null
        );
        if (!res) {
            return false;
        }
        showLoader(false);
        if (!res.autoaprobacion) {
            tri_requiere_aprobacion = "SI";
        }
        await saveForm(null, "", "", {
            "tri_requiere_aprobacion": tri_requiere_aprobacion,
            "frm_aprobador_subrogacion": res.aprobador,
            "array_aprobadores": JSON.stringify(res.aprobadores || []),
            "tri_task_destino": taskData?.element_id
        })
        $("#frm_aprobador_subrogacion").setValue(res.aprobador);
    }
    if (taskData?.element_id == "node_3691") {//Designación de Abogado
        let mayorIncurrido = await getMayorIncurrido(0, caseData.tri_response_core.data.subClaimId);
        let res = await getUsuarioAprobador(
            "RECOVERIES (ABANDONO E INGRESO)",
            mayorIncurrido.mayorIncurrido,
            caseData?.usuario_sub || null
        );
        if (!res) {
            return false;
        }
        showLoader(false);
        await saveForm(null, "", "", {
            "tri_task_destino": taskData?.element_id,
            "array_aprobadores": JSON.stringify(res.aprobadores || [])
        })
        $("#frm_aprobador_subrogacion").setValue(res.aprobador);
    }

    /*if (taskData?.element_id == "node_3866" && $("#frm_subrogacion_serecupero").getValue() == "SI") {//Llenar recupero

    } else {
        $("#frm_aprobador_subrogacion").setValue("");
    }*/
    return true;
}

$("#btn_guardar_subrogacion").find("button").on("click", function () {
    enviarCaso("CONTINUAR", "Guardar Subrogación");
});

$("#btn_sub_aceptar").find("button").on("click", function () {
    $("#frm_subrogacion_casoAceptado").setValue("SI");
    enviarCaso("APROBAR", "Aceptar Caso de Subrogación");

});

$("#btn_sub_rechazar").find("button").on("click", function () {
    $("#frm_subrogacion_casoAceptado").setValue("NO");
    enviarCaso("RECHAZAR", "Rechazar Caso de Subrogación");
});

setControlListener(["frm_subrogacion_valorRecupero", "frm_subrogacion_valorRealRecupero"], 'input', e => {
    //Decimales con punto, sin comas, y solo números y maximos dos decimales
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

$(document).ready(function () {
    setTimeout(() => {
        changeSubrogacion();
        let tasks = ["node_3603", "node_3691", "node_3866", "node_3929", "node_3799", "node_4186"];
        let task_ei = taskData?.element_id || null;
        if (!tasks.includes(task_ei)) {
            toggleValidationForm(false, "98080909969680d93203f12066589525");
        }
    }, 1000);
});