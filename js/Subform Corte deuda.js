toggleVisibility("#frm_valor_prima_pendiente_robo", false);
toggleVisibility("#frm_valor_financiero_robo", false);
toggleVisibility("#grid_doc_cliente_rt", false);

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
  "#form\\[frm_valor_asegurado_robo\\]",
  "#form\\[frm_valor_asegurado_rt\\]"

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


//resultados

  
let deducibleRaw = $("#frm_chkCoberturas_valorDeducible_robo").getValue();
let valorAsegurado = parseFloat($("#frm_valor_asegurado_robo").getValue()) || 0;

let deducible = obtenerDeducibleNormalizado(deducibleRaw);
let resultado = 0;

if (valorAsegurado > 0) {
    if (String(deducibleRaw).includes("%")) {
        resultado = deducible * valorAsegurado;
    } else {
        resultado = (deducible / valorAsegurado) * 100;
    }
}

$("#frm_deducible_valor_asegurado").setValue(resultado.toFixed(2));
  
  function obtenerDeducibleNormalizado(valor) {
    if (valor === null || valor === undefined) return 0;

    valor = String(valor).trim();

    if (valor.includes("%")) {
        let numero = parseFloat(valor.replace("%", "").trim()) || 0;
        return numero / 100;
    }

    return parseFloat(valor) || 0;
}

//Valor neto indemnización Valor Asegurado
let vasegurado = parseFloat($("#frm_valor_casco_robo").getValue()) || 0;
let vpoliza = parseFloat($("#frm_costo_exclusivo_poliza_robo").getValue()) || 0;
let valorNeto = vasegurado - deducible - vpoliza;

$("#frm_valor_neto_indemnizacion_va").setValue(valorNeto.toFixed(2));

//Deducible Valor Pactado

$("#frm_deducible_valor_pactado").setValue(resultado.toFixed(2));
$("#frm_valor_neto_indemnizacion_vp").setValue(valorNeto.toFixed(2));
$("#frm_pago_asegurado").setValue(valorNeto.toFixed(2));


$("#frm_valor_asegurado_rt").setOnchange(function (newVal, oldVal) {
  let porcentaje = parseFloat(String(newVal || "").replace(/,/g, "")) || 0;
  let valorAsegurado = parseFloat(
    String($("#frm_valor_pactado_robo").getValue() || "").replace(/,/g, "")
  ) || 0;

  let total = (porcentaje / 100) * valorAsegurado;
  $("#frm_chkCoberturas_valorDeducible_robo").setValue(total.toFixed(2));
  console.log("valor porcentaje:", porcentaje);
  console.log("valor asegurado:", valorAsegurado);
  //console.log("valor campo:", $("#frm_chkCoberturas_valorDeducible_robo").getValue());
}); 