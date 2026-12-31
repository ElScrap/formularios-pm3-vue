$("#frm_asignacion_financiera").setOnchange(function (newVal, oldVal) {
    let descripcion = "";

    try {
        descripcion = $("#frm_asignacion_financiera").getText() || "";
    } catch (e) {
        descripcion = $("#frm_asignacion_financiera option:selected").text() || "";
    }

    $("#frm_financiero_robo").setValue(descripcion.trim());
});