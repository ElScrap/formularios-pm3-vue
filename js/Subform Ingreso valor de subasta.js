
$("#frm_valor_recovery").setOnchange(async function (newValue, oldValue) {

});

readOnlyField(["#frm_usuario_subastador", "#frm_correo_subastador"], true);

setControlListener('frm_valor_recovery', 'input', function (e) {
    //Numero con dos decimales nomas 12.65, 12.635 se convierte a 12.63, 12.6 se convierte a 12.60, 12 se convierte a 12.00
    let value = e.target.value;
    value = value.replace(/[^0-9.]/g, ''); // Elimina caracteres no numéricos ni puntos
    const parts = value.split('.');
    if (parts.length > 2) {
        value = parts[0] + '.' + parts[1]; // Mantiene solo el primer punto
    }
    if (parts[1]) {
        value = parts[0] + '.' + parts[1].substring(0, 2); // Limita a dos decimales
    }

    e.target.value = value;
});

["#frm_salvamento_requiere_motor", "#frm_subastadora_requiere"].forEach(function (id) {
    $(id).setOnchange(function () {
        if (id == "#frm_salvamento_requiere_motor" && $("#frm_salvamento_requiere_motor").getValue() != "SI") {
            $("#frm_subastadora_requiere").setValue("NO");
            return;
        }
        validarFormularioIVS();
    });
});

function validarFormularioIVS() {
    let subastaCmp = ["#frm_valor_recovery", "#frm_subastadora_requiere"];

    let subastadoraCmp = ["#frm_usuario_subastador", "#frm_correo_subastador", "#frm_nombre_subastadora", "#frm_date_subasta"];

    let requiereSalvamento = $("#frm_salvamento_requiere_motor").getValue() === "SI";
    let requiereSubasta = $("#frm_subastadora_requiere").getValue() === "SI";

    toggleVisibility(subastaCmp, requiereSalvamento);
    toggleVisibility(subastadoraCmp, requiereSubasta);
    deleteWithRow("#47240181369a48bdb8a3c35042737289");
    if (!requiereSalvamento) {

    }
}
$(document).ready(function () {
    setTimeout(() => {
        validarFormularioIVS();
        let tasks = ["node_3576", "node_3752", "node_3604", "node_4062"];
        let task_ei = taskData?.element_id || null;
        if (!tasks.includes(task_ei)) {
            toggleValidationForm(false, ["12633422869a48261c10ed6046006850", "47240181369a48bdb8a3c35042737289", "57440820769700889f38786085320376", "12633422869a48261c10ed6046006850"]);
        }
        let subastadora = caseData?.frm_subastadora_perdidaTotal || '';
        if (subastadora) {
            disableField(["#frm_nombre_subastadora", "#frm_salvamento_requiere_motor", "#frm_subastadora_requiere"], true);  // Bloquear
            $("#frm_nombre_subastadora").setValue(subastadora);
            $("#frm_salvamento_requiere_motor").setValue("SI");
            $("#frm_subastadora_requiere").setValue("SI");
        }
    }, 500);

});