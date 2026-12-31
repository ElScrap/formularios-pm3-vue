$("#btn_aprobaciones_aceptar")
  .find("button")
  .on("click", function () {
    enviarCaso("APROBAR", "APROBAR");
});

$("#btn_aprobaciones_rechazar")
  .find("button")
  .on("click", function () {
    enviarCaso("RECHAZAR", "RECHAZAR");
});

$("#btn_aprobaciones_devolver")
  .find("button")
  .on("click", function () {
    enviarCaso("DEVOLVER", "DEVOLVER");
});

toggleVisibility("#frm_valor_prima_pendiente_robo", false);
toggleVisibility("#frm_valor_financiero_robo", false);

activar();


numericoyDosDecimales([
  "#form\\[frm_avaluo_comercial_robo\\]",
  "#form\\[frm_valor_pactado_robo\\]",
  "#form\\[frm_matricula_multa_robo\\]",
  "#form\\[frm_costo_exclusivo_poliza_robo\\]",
  "#form\\[frm_valor_prima_pendiente_robo\\]",
  "#form\\[frm_valor_financiero_robo\\]",
  "#form\\[frm_valor_casco_robo\\]",
  "#form\\[frm_valor_extra_robo\\]",
  "#form\\[frm_valor_asegurado_robo\\]"

]);


function activar(){
 let valor = $("#frm_vehiculo_financiado_robo").getValue();
 let prima = $("#frm_existen_primas_pendientes").getValue();

 if (valor === "SI") {
    toggleVisibility("#frm_valor_financiero_robo", true);

  } else {
    toggleVisibility("#frm_valor_financiero_robo", false);
    $("#frm_valor_financiero_robo").setValue("");
  }
  
  if (prima === "SI") {
    toggleVisibility("#frm_valor_prima_pendiente_robo", true);

  } else {
    toggleVisibility("#frm_valor_prima_pendiente_robo", false);
    $("#frm_valor_prima_pendiente_robo").setValue("");
  }
}

function initTextAreaNegativa() {
  const element = $("#frm_informe_robo").find("textarea.pmdynaform-control-textarea");

  element.summernote({
    width: "100%",
    height: "100%",
    lang: "es-ES",
    toolbar: [
      ["style", ["bold", "underline"]],
      ["para", ["ul", "ol", "paragraph"]],
      ["insert", ["picture"]]
    ],
    fontNames: ["Arial"],
    fontNamesIgnoreCheck: ["Arial"],
    fontName: "Arial",
    defaultFontName: "Arial",
    styleWithSpan: false,
    callbacks: {
      onImageUpload: function (files) {
        if (!files || !files.length) return;

        for (let i = 0; i < files.length; i++) {
          ////insertarImagenComprimidaEnSummernote(files[i], element);
        }
      },
      onPaste: function (e) {
        const clipboardData = (e.originalEvent || e).clipboardData;
        if (!clipboardData || !clipboardData.items) return;

        for (let i = 0; i < clipboardData.items.length; i++) {
          const item = clipboardData.items[i];

          if (item.kind === "file" && item.type.indexOf("image") === 0) {
            e.preventDefault();
            const file = item.getAsFile();

            if (file) {
             // insertarImagenComprimidaEnSummernote(file, element);
            }
            return;
          }
        }
      }
    }
  });

  element.on("summernote.change", function (we, contents) {
    $("#frm_informe_robo").setValue(contents);
  });

  setTimeout(function () {
    $(".note-group-image-url").hide();
    $(".note-image-url").closest(".form-group").hide();

    element.summernote("disable");
  }, 200);
}
