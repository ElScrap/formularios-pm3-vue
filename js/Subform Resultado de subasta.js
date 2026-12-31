
$(document).ready(function () {
    disableField("#frm_reSubasta_seVendio", $("#frm_reSubasta_envioSubastadora").getValue() == "NO" || taskData?.element_id == "node_4062");
    toggleVisibility("#frm_reSubasta_valorReal", $("#frm_reSubasta_seVendio").getValue() == "SI");
    //toggleVisibility("#frm_reSubasta_envioSubastadora", false);
    let tasks = ["node_3576", "node_3752", "node_3604", "node_4062"];
    let task_ei = taskData?.element_id || null;
    let requiereSubasta = $("#frm_subastadora_requiere").getValue() === "SI";
    if (!tasks.includes(task_ei)) {
        disableField(["#frm_reSubasta_seVendio", "#frm_reSubasta_valorReal"], true);
        toggleValidationForm(false, ["12633422869a48261c10ed6046006850", "47240181369a48bdb8a3c35042737289", "57440820769700889f38786085320376"]);
    }
    if (!requiereSubasta) {
        toggleValidationForm(false, "47240181369a48bdb8a3c35042737289");
    }
});

$("#frm_reSubasta_seVendio").setOnchange(function (newValue, oldValue) {
    toggleVisibility("#frm_reSubasta_valorReal", newValue == "SI");
});

setControlListener('frm_reSubasta_valorReal', 'input', function (e) {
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