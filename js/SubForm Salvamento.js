var host = PMDynaform.getHostName(); // get the hostname
var ws = PMDynaform.getWorkspaceName(); // get the current workspace

$(document).ready(function () {
  // Llamar a getNotas cuando cargue la página
  getNotas();
  let tasks = ["node_3576", "node_3752", "node_3604", "node_4062"];
  let task_ei = taskData?.element_id || null;
  if (!tasks.includes(task_ei)) {
    toggleValidationForm(false, ["12633422869a48261c10ed6046006850", "47240181369a48bdb8a3c35042737289", "57440820769700889f38786085320376"]);
  }
  let ramo = caseData?.ramo_bpm || null;
  if(ramo == "motor"){
    deleteWithRow(["#57440820769700889f38786085320376"]);
  }else{
    deleteWithRow(["#12633422869a48261c10ed6046006850", "#47240181369a48bdb8a3c35042737289"]);
  }
});


$("#btn_agr_nota_salvamento")
  .css("margin-top", "15px")
  .find("button")
  .on("click", function () {
    enviarNota($("#frm_salvamento_hnContenido").getValue(), "INTERNO", function (nota) {
      $("#frm_salvamento_hnContenido").setValue("");
      getNotas();
      let aData = [
        {
          value: nota?.NAME
        },
        {
          value: nota?.USERNAME
        },
        {
          value: nota?.COMENTARIO
        },
        {
          value: nota?.FECHA_INICIO
        }
      ];
      $("#grid_salvamento_notas").addRow(aData);
      saveForm('57440820769700889f38786085320376');
    });
  });

$("#btn_guardar_salvamento")
  .find("button")
  .on("click", function () {
    enviarCaso("CONTINUAR", "Guardar Salvamento");
  });

function validarCAmposSalvamento() {
  toggleVisibility("#btn_guardar_salvamento", false);
  if (taskData?.element_id == "node_3576") {
    toggleVisibility("#btn_guardar_salvamento", true);
  } else {
    disableField(["#frm_salvamento_requiere"], true);
  }
  toggleWithRow('#btn_agr_nota_salvamento', (taskData?.element_id == "node_3576" || taskData?.element_id == "node_4062"))
}

validarCAmposSalvamento();