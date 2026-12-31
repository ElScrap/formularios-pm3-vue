var host1 = PMDynaform.getHostName(); // get the hostname
var ws2 = PMDynaform.getWorkspaceName(); // get the current workspace

$("span.grid-empty-message").each(function () {
  // Cambiar al mensaje en español
  $(this).text("No hay datos disponibles");
});

function renderPanels() {
  if (!window.top._requestData) return;

  const bindElements = document.querySelectorAll("#panelCabecera [data-bind]");

  function getValueFromPath(obj, path) {
    return path.split(".").reduce((acc, part) => {
      if (acc && acc[part] !== undefined) {
        return acc[part];
      }
      return undefined;
    }, obj);
  }

  bindElements.forEach((el) => {
    const rawTemplate = el.getAttribute("data-bind").trim();
    const type = (el.getAttribute("data-type") || "text").toLowerCase();

    // Separar por ||
    const parts = rawTemplate.split("||").map((p) => p.trim());

    let finalValue = "";

    for (let part of parts) {
      let candidate = part;

      // Buscar expresiones {{...}}
      const matches = part.match(/{{(.*?)}}/g);

      if (matches) {
        // Reemplazar todas las expresiones dentro del texto
        let existe = false;
        candidate = part.replace(/{{(.*?)}}/g, (_, expr) => {
          let value = getValueFromPath(window.top._requestData, expr.trim());
          if (value === undefined || value === null || value === "") return "";
          if (typeof value === "object") value = JSON.stringify(value);
          if (type === "date") value = formatDate(value);
          existe = true;
          return value;
        });
        if (!existe) candidate = "";
      } else {
        // Si no hay {{ }}, asumimos que es un path directo
        let value = getValueFromPath(window.top._requestData, part);
        if (value !== undefined && value !== null && value !== "") {
          if (typeof value === "object") value = JSON.stringify(value);
          if (type === "date") value = formatDate(value);
          candidate = value;
        } else {
          candidate = "";
        }
      }

      // Si encontramos algo válido, paramos
      if (candidate && candidate.trim() !== "") {
        finalValue = candidate;
        break;
      }
    }

    el.textContent = finalValue;
  });
}

// Ejecutar al cargar
renderPanels();

function toggleLabelsWithForms(selectorLabelArray, show, toggleValidation = false) {
  if (!Array.isArray(selectorLabelArray)) {
    selectorLabelArray = [selectorLabelArray];
  }
  selectorLabelArray.forEach((selectorLabel) => {
    const label = $(selectorLabel);
    const span = label.find(".subtitulo");

    // Ocultamos o mostramos el label
    if (show) {
      label.closest(".pmdynaform-field.row.show-grid").show();
    } else {
      label.closest(".pmdynaform-field.row.show-grid").hide();
    }

    // Recorremos sus subformularios y los ocultamos o mostramos
    const subforms = span.attr("subform");
    if (subforms) {
      if (toggleValidation) toggleValidationForm(show, subforms.split("|"));
      subforms.split("|").forEach((id) => {
        const element = $("#" + id);
        const $container = element.closest(".pmdynaform-field.row.show-grid");
        const $container2 = element.closest(".pmdynaform-field-form");
        if (show) {
          element.show();
          $container2.show();
          $container.css("margin-bottom", "1.5rem");
          $container.css("height", "auto");
        } else {
          $container.css("margin-bottom", "0");
          $container.css("height", "0");
          element.hide();
          $container2.hide();
        }
      });
    }
  });
}


async function getAsyncDatos({
  url = "/sysworkflow/es/3zurich/beesmartec/services/claims/portal/includes/global/externo-services/business.php",
  method = "GET",
  params = {},
  body = null,
  type = "json", // json | form | formData
  headers = {},
}) {
  try {
    let fullUrl = url;

    // Params en URL
    if (Object.keys(params).length) {
      const searchParams = new URLSearchParams();

      Object.entries(params).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach((item) => {
            searchParams.append(`${key}[]`, item);
          });
        } else if (value !== undefined && value !== null) {
          searchParams.append(key, value);
        }
      });

      const queryString = searchParams.toString();

      fullUrl += (url.includes("?") ? "&" : "?") + queryString;
    }

    const defaultHeaders = {
      Accept: "application/json",
    };

    let finalBody = null;

    // Configuración según type
    if (method.toUpperCase() !== "GET") {
      if (type === "json") {
        defaultHeaders["Content-Type"] = "application/json";
        finalBody = JSON.stringify(body);
      }
      else if (type === "form") {
        defaultHeaders["Content-Type"] = "application/x-www-form-urlencoded";
        finalBody = new URLSearchParams(body).toString();
      }
      else if (type === "formData") {
        // ⚠️ MUY IMPORTANTE:
        // NO setear Content-Type, fetch lo hace solo con el boundary
        finalBody = body;
      }
    }

    const response = await fetch(fullUrl, {
      method,
      headers: { ...defaultHeaders, ...headers },
      body: finalBody,
    });

    if (!response.ok) {
      console.error("Error en la respuesta:", response.status, response.statusText);
    }

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return await response.json();
    } else {
      return await response.text();
    }
  } catch (error) {
    console.error("Error en getAsyncDatos:", error);
    return null;
  }
}

async function ejeuctarTrigger(triggerId, app_number = null) {
  return await getAsyncDatos({
    url: `/sysworkflow/es/3zurich/beesmartec/services/bpm4/api_triggers`,
    method: "POST",
    body: {
      id_trigger: triggerId,
      case_number: app_number || caseData?.APP_NUMBER
    }
  });
}
function formatDate(dateStr = null) {
  const d = dateStr ? new Date(dateStr) : new Date();
  if (isNaN(d)) return dateStr; // si no es fecha válida, lo dejamos como está
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function toggleWithRow(selectores, show) {
  if (!Array.isArray(selectores)) {
    selectores = [selectores];
  }
  selectores.forEach((selector) => {
    $(selector).closest(".pmdynaform-field.row.show-grid").toggle(show);
    let controlsIds = $(selector)
      .closest(".pmdynaform-field.row.show-grid")
      .find("div[id].form-group")
      .map(function () {
        return this.id;
      })
      .get();
    controlsIds.forEach((id) => {
      if (show) {
        $("#" + id).enableValidation();
      } else {
        $("#" + id).disableValidation();
      }
    });
  });
}

function validarNumeroIdentificacion({
  selectorIdentificacion,
  tipoIdentificacion,
}) {
  const numeroIdentificacion = $(selectorIdentificacion).getValue();
  if (numeroIdentificacion && tipoIdentificacion) {
    switch (tipoIdentificacion) {
      case "CEDULA":
        if (!/^\d{10}$/.test(numeroIdentificacion)) {
          showAlert({
            title: "Error",
            message:
              "El número de identificación debe tener 10 dígitos enteros para Cédula.",
          });
          $(selectorIdentificacion).setValue("");
          return false;
        }
        break;
      case "RUC":
        if (
          !/^\d{13}$/.test(numeroIdentificacion) ||
          !numeroIdentificacion.endsWith("001")
        ) {
          showAlert({
            title: "Error",
            message: "El RUC debe tener 13 dígitos enteros y terminar en 001.",
          });
          $(selectorIdentificacion).setValue("");
          return false;
        }
        break;
      case "PASAPORTE":
        return true; // No se valida pasaporte
      default:
        showAlert({
          title: "Error",
          message: "Tipo de identificación no soportado.",
        });
        return false;
    }
    return true;
  }

  return false;
}

function disableField(selectores, estado = true) {
  if (!Array.isArray(selectores)) {
    selectores = [selectores];
  }
  selectores.forEach((selector) => {
    let cont = $(selector)?.getControl();
    if (!Array.isArray(cont)) {
      cont?.attr("disabled", estado);
      cont?.css("background-color", estado ? "#eee" : "white");
      cont?.css("cursor", estado ? "not-allowed" : "auto");
    }

  });
}
function readOnlyField(selectores, estado = true, gridId = null, row = null) {
  if (!Array.isArray(selectores)) {
    selectores = [selectores];
  }
  let filas = gridId ? $("#" + gridId).find(".pmdynaform-grid-row") : null;
  filas = row && filas ? [$(filas[row - 1])] : filas;

  if (gridId && filas) {
    filas.forEach((fila) => {
      selectores.forEach((selector) => {
        let celdas = fila.find(".grid-cell-responsive");
        var index = celdas.index(
          celdas.has('[id*="' + selector.replace("#", "") + '"]')
        );
        let cont = $("#" + gridId).getControl(row, index + 1);

        if (!Array.isArray(cont)) {
          let tag = cont?.prop("tagName")?.toLowerCase();
          if (tag == "input" || tag == "textarea") {
            let type = cont?.attr("type");

            if (type === "radio" || type === "checkbox") {
              cont?.prop("disabled", estado);
            } else {
              cont?.attr("readonly", estado);
            }
            cont?.css("background-color", estado ? "#eee" : "white");
            cont?.css("cursor", estado ? "not-allowed" : "auto");
          } else {
            cont?.css("pointer-events", estado ? "none" : "auto");
            cont?.css("background-color", estado ? "#eee" : "white");
            cont?.closest(".pmdynaform-field").css("cursor", estado ? "not-allowed" : "auto");
          }
        }
      });
    });
  }
  selectores.forEach((selector) => {
    let cont = $(selector)?.getControl();
    if (!Array.isArray(cont)) {
      let tag = cont?.prop("tagName")?.toLowerCase();
      if (tag == "input" || tag == "textarea") {
        let type = cont?.attr("type");

        if (type === "radio" || type === "checkbox") {
          cont?.prop("disabled", estado);
        } else {
          cont?.attr("readonly", estado);
        }
        cont?.css("background-color", estado ? "#eee" : "white");
        cont?.css("cursor", estado ? "not-allowed" : "auto");
      } else {
        cont?.css("pointer-events", estado ? "none" : "auto");
        cont?.css("background-color", estado ? "#eee" : "white");
        cont?.closest(".pmdynaform-field").css("cursor", estado ? "not-allowed" : "auto");
      }
    }
  });
}

function disabledForms(formsIds, estado = true) {
  if (!Array.isArray(formsIds)) {
    formsIds = [formsIds];
  }
  formsIds.forEach((formId) => {
    $("#" + formId)
      ?.getFields()
      .forEach(function (field) {
        field.getControl()?.attr("disabled", estado);
        field.getControl()?.css("background-color", estado ? "#eee" : "white");
        field.getControl()?.css("cursor", estado ? "not-allowed" : "auto");
      });
  });
}

function getDatosForm(formId) {
  const formData = {};
  $("#" + formId)
    .getFields()
    .forEach(function (field) {
      formData[field.getInfo().id] = field.getValue();
      formData[field.getInfo().id + '_label'] = field.getText();
    });
  return formData;
}

function setDatosForm(formId, data, limpiar = false, onlyInputs = true) {
  let tiposSaltar = onlyInputs ? [""] : [];
  $("#" + formId)
    .getFields()
    .forEach(function (field) {
      let info = field.getInfo();
      if (data.hasOwnProperty(info.id) && data[info.id]) {
        let value = data[info.id];
        //TRansformar objetos a string, menos si es un array, que se deja como array
        if (typeof value === "object" && !Array.isArray(value)) {
          value = JSON.stringify(value);
        }
        field.setValue(value);
      } else {
        if (limpiar && !tiposSaltar.includes(info.dataType)) field.setValue(Array.isArray(field.getValue()) ? [] : "");
      }
    });
}

function parseDate(value, isDDMMYYYY = false) {
  if (!value) return null;

  // Si no es formato DD/MM/YYYY, usar el método original
  if (!isDDMMYYYY) {
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }

  // Parsear manualmente el formato DD/MM/YYYY
  if (typeof value !== "string") return null;

  const parts = value.split("/");
  if (parts.length !== 3) return null;

  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // Meses: 0-11
  const year = parseInt(parts[2], 10);

  // Validar números
  if (isNaN(day) || isNaN(month) || isNaN(year)) return null;

  const d = new Date(year, month, day);

  // Verificar que la fecha creada coincida con los valores ingresados
  if (
    d.getDate() !== day ||
    d.getMonth() !== month ||
    d.getFullYear() !== year
  ) {
    return null;
  }

  return d;
}

function getObjectValueGrid(idGrid, byTitulos = false) {
  let datos = $("#" + idGrid).getValue() || [];
  let titulos = $("#" + idGrid + " .pmdynaform-grid-thead .title-column");
  let resultado = datos.map((fila) => {
    let obj = {};
    let indexCont = 0;
    titulos.each(function (index) {
      indexCont++;
      obj[$(this).text()] = fila[index];
    });
    for (let i = indexCont; i < fila.length; i++) {
      obj[`extra_field_${i - indexCont + 1}`] = fila[i];
    }
    return obj;
  });
  if (byTitulos) return resultado;
  resultado = [];
  let rows = $("#" + idGrid + " .pmdynaform-grid-row");
  rows.each(function (rowIndex) {
    let obj = {};
    let inputs = $(this).find("input, select, textarea");
    inputs.each(function (inputIndex) {
      let idAttr = $(this).attr("id") || "";
      const matches = [...idAttr.matchAll(/\[(.*?)\]/g)].map((m) => m[1]); //"form[idgrid][fila][idValido]"
      let idValido = matches ? matches[2] : null;
      if (idValido && obj[idValido] === undefined) obj[idValido] = $(this).val();
      if ($(this).is("select")) {
        let selectedOption = $(this).find("option:selected");
        if (selectedOption.length) {
          obj[idValido + "_label"] = selectedOption.text();
        }
      }
    });
    resultado.push(obj);
  });
  return resultado;
}
function setObjetValueGrid(idGrid, dataArray, mode = "replace") {
  let rows = $("#" + idGrid + " .pmdynaform-grid-row");
  let ids = [];
  let modosPermitidos = ["replace", "append"];

  if (!modosPermitidos.includes(mode)) {
    console.error(`Modo no permitido: ${mode}. Usando "replace" por defecto.`);
    mode = "replace";
  }
  if (mode === "replace") clearGrid(idGrid);
  let index = $("#" + idGrid).getNumberRows();
  for (fila of dataArray) {
    $("#" + idGrid).addRow();
    index++;
    let row = $("#" + idGrid + " .pmdynaform-grid-row").last();
    let inputs = $(row).find("input, select, textarea, a");
    inputs.each(function (inputIndex) {
      let idAttr = $(this).attr("id") || "";
      const matches = [...idAttr.matchAll(/\[(.*?)\]/g)].map((m) => m[1]); //"form[idgrid][fila][idValido]"
      let idValido = matches ? matches[2] : null;
      if (idValido) {
        let valor = fila[idValido] || "";
        if (valor) {
          if ($(this).is("a")) {//alivar si es un elemnto a
            $(this).attr("href", valor);
          }
          $(this).val(valor);
          //Encontrar el objeto .label-text hermano mas cercano
          let $labelText = $(this).siblings("[class*='label-']").first();
          if ($labelText.length) {
            $labelText.text(valor);
          }
        }

      }
    });
  }
}

function toggleVisibility(selectors, show, justOpacity = false) {
  // Aseguramos que sea array
  if (!Array.isArray(selectors)) {
    selectors = [selectors];
  }
  selectors.forEach((selector) => {
    let $el = $(selector);

    let $parent = $el.parent(); // padre directo del selector
    let $fila = $el.closest(".pmdynaform-field.row.show-grid");

    if (show) {
      $parent.toggle(true);
      $parent.css({
        opacity: 1,
        pointerEvents: "auto",
        visibility: "visible"
      });
      $el.enableValidation();
    } else {
      $el.disableValidation();
      if (justOpacity) {
        $parent.toggle(true);
        $parent.css({
          opacity: 0,
          pointerEvents: "none",
          visibility: "hidden"
        });
      } else {
        $parent.toggle(false);
      }
    }

    // Revisamos si todos los hijos de la fila están ocultos
    let allHidden = true;
    $fila.children().each(function () {
      if ($(this).css("display") !== "none") {
        allHidden = false;
        return false; // break
      }
    });
    $fila.toggle(!allHidden);
  });
}

function editColSpan(selectores, newColSpan) {
  if (!Array.isArray(selectores)) {
    selectores = [selectores];
  }
  selectores.forEach((selector) => {
    let $el = $(selector);
    let regex = /col-(?:sm|md|lg)-(\d+)/;
    let classes = $el.attr("class") || "";
    let match = classes.match(regex);

    if (match) {
      let currentColSpan = parseInt(match[1], 10);
      if (currentColSpan !== newColSpan) {
        // eliminamos clases col- y le ponemos la suma
        $el.removeClass(function (i, c) {
          return (c.match(/col-(?:sm|md|lg)-\d+/g) || []).join(" ");
        });

        // Agregamos las nuevas clases sumadas
        ["sm", "md", "lg"].forEach((bp) => {
          $el.addClass(`col-${bp}-${newColSpan}`);
        });
      }
    }
  });
}
function validarFormularioRequeridos(selectorForm) {
  const excepciones = new Set(["frm_accion"]);
  const valuesErroneos = new Set(["", null, undefined, "-"]);
  const etiquetasId = [];
  const labels = [];
  const ids = new Set();
  let focused = false;
  let form = selectorForm ? $(selectorForm) : $("form").first();
  let fields = [];
  try {
    fields = form.getFields ? form.getFields() : [];
  } catch (e) {
    console.error("Error obteniendo campos del formulario:", e);
    return [];
  }

  fields.forEach((field) => {
    const info = field.getInfo();
    const value = field.getValue();

    const invalido =
      valuesErroneos.has(value) || (Array.isArray(value) && value.length === 0);
    const requerido =
      info.enableValidate && info.required && !excepciones.has(info.id);
    const existe = $("#" + info.id).length > 0;
    const tieneControl = field.getControl();
    const isMultiFile = info.dataType === "multiplefile";

    if (requerido && invalido && existe && tieneControl) {
      /*Antes
      if (isMultiFile) {
        const archivosSubidos = info.filesUpload || 0;
        if (archivosSubidos > 0) {
          return;
        }
        $("#" + info.id).css({
          color: "red",
        });
      }*/
      if (isMultiFile) {
        const archivosSubidos = info.filesUpload || 0;
        const idVariable = window.archivosMultipleFile?.[info.id];
        const nombresGuardados = idVariable
          ? $("#" + idVariable).getValue()
          : "";

        const archivosInterceptados =
          window._archivosInterceptados?.[info.id] || [];

        if (
          archivosSubidos > 0 ||
          (nombresGuardados && nombresGuardados.trim() !== "") ||
          archivosInterceptados.length > 0
        ) {
          return;
        }

        $("#" + info.id).css({ color: "red" });
      }
      if (!ids.has(info.id)) {
        labels.push(field.getLabel());
        ids.add(info.id);
      }


      // Resetear valor según tipo
      Array.isArray(value) ? field.setValue([]) : field.setValue("");

      // Enfocar solo el primero inválido
      if (!focused) {
        field?.getControl()?.focus?.();
        focused = true;
      }

      // Mostrar control
      $("#" + info.id).show();

      console.log("Campo requerido inválido:", info.id);
      // Buscar el subform padre
      const formId = $("#" + info.id)
        .closest('[role="form"]')
        .attr("id");
      const $span = $(`span[subform]`).filter(function () {
        return ($(this).attr("subform") || "").split("|").includes(formId);
      }).closest('div.pmdynaform-field-subtitle');

      if ($span.length) {
        etiquetasId.push($span.attr("id"));
      }
    }

    if (requerido && existe && tieneControl && info.valid === false) {
      console.log("Campo inválido:", info.id);
      if (!ids.has(info.id)) {
        labels.push(field.getLabel());
        ids.add(info.id);
      }
      $("#" + info.id).show();
      const formId = $("#" + info.id)
        .closest('[role="form"]')
        .attr("id");
      const $span = $(`span[subform]`).filter(function () {
        return ($(this).attr("subform") || "").split("|").includes(formId);
      }).closest('div.pmdynaform-field-subtitle');

      if ($span.length) {
        etiquetasId.push($span.attr("id"));
      }
    }
  });

  desplegarAcordeon(etiquetasId, true);
  let idFirstPestania = tabs.find(t => t.etiquetas.some(e => etiquetasId.includes(e.replace("#", ""))))?.id;
  $("[data-tab='" + idFirstPestania + "']").trigger("click");
  return labels;
}

function toggleValidationForm(estado = false, formId = null) {
  if (!Array.isArray(formId)) {
    formId = formId ? [formId] : [];
  }
  try {
    if (formId.length === 0) {
      let form = $("form").first();
      form.getFields()?.forEach((field) => {
        estado ? field.enableValidation() : field.disableValidation();
      });
    } else {
      formId.forEach((id) => {
        let form = $("#" + id);
        form.getFields()?.forEach((field) => {
          estado ? field.enableValidation() : field.disableValidation();
        });
      });
    }
  } catch (error) {
    console.error("Error toggling validation:", error);
  }
}
function clearGrid(gridId) {
  var rows = $("#" + gridId).getNumberRows();
  for (var i = rows; i >= 1; i--) {
    $("#" + gridId).deleteRow(i);
  }
}

function llenarGridArray({ list = [], gridId = "", mapeo = [] }) {
  clearGrid(gridId);
  list.forEach(function (item, index) {
    let aData = [];
    mapeo.forEach(function (map) {
      var value = getValueByPath(item, map.field, "N/A");
      value = map.function ? map.function(value, item, index) : value;
      aData.push({ value: value });
    });
    $("#" + gridId).addRow(aData);
  });
}
/**
 * Llena un combo (select) con opciones a partir de una lista.
 * @param {Object} param0 - Parámetros de entrada.
 * @param {Array} param0.list - Lista de elementos a agregar al combo.
 * @param {string} param0.comboId - ID del combo (sin `#`).
 * @param {Object} param0.mapeo - Mapeo de campos para el combo, con las siguientes propiedades:
 *   - `value`: Nombre del campo en los objetos de la lista para el valor de la opción.
 *   - `valueFunction`: (Opcional) Función para transformar el valor antes de asignarlo, recibe todo el item.
 *   - `text`: Nombre del campo en los objetos de la lista para el texto de la opción.
 *  - `textFunction`: (Opcional) Función para transformar el texto antes de asignarlo, recibe todo el item.
 * @param {string} [param0.gridId] - (Opcional) ID del grid si el combo está dentro de un grid. Si se proporciona, se buscará el combo dentro del grid.
 *
 */
function llenarComboArray({
  list = [],
  comboId = "",
  mapeo = {},
  gridId = "",
  emptyOptionText = "-- Seleccione --",
  emptyOptionValue = "",
  defaltValue = null,
}) {
  const $combo = gridId
    ? $("#" + gridId)
      .find("[id*= " + comboId + "]")
      .find("select")
    : $("#" + comboId).find("select");
  $combo.each(function () {
    const $sel = $(this); // este select en particular
    const oldValue = $sel.val();
    const oldText = $sel.find("option:selected").text();

    $sel.empty();
    if (emptyOptionText) {
      $sel.append($("<option>").attr("value", emptyOptionValue).text(emptyOptionText));
    }
    let isOldValueInList = false;
    let isOldTextInList = false;
    let isDefaltValueInList = false;

    list.forEach(function (item) {
      let value = item[mapeo.value] || "";
      isOldValueInList = isOldValueInList || value == oldValue;
      isDefaltValueInList = isDefaltValueInList || value == defaltValue;
      value = mapeo.valueFunction ? mapeo.valueFunction(item) : value;

      let text = item[mapeo.text] || "";
      isOldTextInList = isOldTextInList || text == oldText;
      text = mapeo.textFunction ? mapeo.textFunction(item) : text;

      $sel.append(
        $("<option>").attr("value", value).text(text).data("item", item)
      );
    });
    if (oldValue && isOldValueInList) {
      $sel.val(oldValue);
    } else if (oldText && isOldTextInList) {
      $sel.val(
        $sel
          .find("option")
          .filter(function () {
            return $(this).text() === oldText;
          })
          .val()
      );
    } else if (defaltValue && isDefaltValueInList) {
      $sel.val(defaltValue);
    } else {
      $sel.val(emptyOptionValue);
    }
  });
}


function llenarSuggestArray({
  list = [],
  comboId = "",
  mapeo = {},
  gridId = "",
}) {

  list = list.map(function (item) {
    let value = item[mapeo.value] || "";
    value = mapeo.valueFunction ? mapeo.valueFunction(item) : value;

    let text = item[mapeo.text] || "";
    text = mapeo.textFunction ? mapeo.textFunction(item) : text;
    return { label: text, value: value };
  });
  var field = getFieldById(comboId);
  var oldValue = field.getValue();
  var oldText = field.getText();
  field.model.set("localOptions", list);   // guarda las locales
  field.model.set("options", list);        // es lo que renderiza el control
  field.model.set("optionsSql", []);       // opcional: limpia remotas si aplica
  // si quieres dejar un valor seleccionado:
  if (oldValue) {
    field.setValue(oldValue);
  } else if (oldText) {
    field.setText(oldText);
  }
}

function getValueByPath(obj, path, defaultValue = null) {
  if (obj == null || path == null) return defaultValue;

  // Aceptar índices numéricos o paths como "0", "a.0.b", etc.
  const parts = String(path).split(".");
  let value = obj;

  for (const part of parts) {
    if (value == null) return defaultValue;

    // Soportar arrays y objetos indistintamente
    if (typeof value === "object" && part in value) {
      value = value[part];
    } else {
      return defaultValue;
    }
  }

  return value ?? defaultValue;
}


function cambiarTituloAcordeon(idAcordeon, newTitulo) {
  const $span = $("#" + idAcordeon).find("span[subform]");
  if ($span.length) {
    const icono = $span.find("i").clone(); // clonamos el ícono para no perderlo
    $span.text(newTitulo).prepend(icono); // ponemos el nuevo título y reinsertamos el ícono al inicio
  }
}
function crearPaginador({
  totalElements = 0,
  pageSize = 10,
  id,
  currentPage = 1,
  forceRecreate = false,
  element = null,
  functionOnChange = null,
}) {
  const $container = element || $("#" + id);
  if ($container.find(".paginador").length && !forceRecreate) {
    return;
  }

  const totalPages = Math.ceil(totalElements / pageSize);
  function render() {
    $container.empty(); // limpiar

    const $ul = $("<ul>").addClass("paginador");

    function createBtn(label, page, disabled = false, active = false) {
      const $li = $("<li>").addClass("page-item").text(label);

      if (disabled) $li.addClass("disabled");
      if (active) $li.addClass("active");
      if (page) $li.data("page", page);

      $ul.append($li);
    }
    // flechita
    createBtn("«", currentPage - 1, currentPage === 1);
    // primero
    createBtn("1", 1, false, currentPage === 1);

    // rango central
    let start = Math.max(2, currentPage - 1);
    let end = Math.min(totalPages - 1, currentPage + 1);

    if (start > 2) createBtn("...", null, true);

    for (let i = start; i <= end; i++) {
      createBtn(i, i, false, currentPage === i);
    }

    if (end < totalPages - 1) createBtn("...", null, true);

    // último
    if (totalPages > 1) {
      createBtn(totalPages, totalPages, false, currentPage === totalPages);
    }

    //Flechita derecha
    createBtn("»", currentPage + 1, currentPage === totalPages);
    $container.append($ul);

    // listeners
    $ul
      .find(".page-item")
      .off("click")
      .on("click", function () {
        const page = $(this).data("page");
        if (page && page > 0 && page <= totalPages) {
          currentPage = page;
          if (typeof functionOnChange === "function") {
            functionOnChange({ page: currentPage, pageSize, totalPages });
          }
          render();
          $container.data("currentPage", currentPage);
          // disparar evento personalizado "change"
          $container.trigger("change", {
            page: currentPage,
            pageSize,
            totalPages,
          });
        }
      });
  }

  render();
}

function desplegarAcordeon(ids, abrir = true) {
  if (!Array.isArray(ids)) {
    ids = [ids];
  }
  if (ids.length === 0) return;
  let primero = $("#" + ids[0]).find("span[subform]");
  $("html, body").animate(
    {
      scrollTop: primero.offset().top - 300,
    },
    800
  );
  ids.forEach((id) => {
    const $span = $("#" + id).find("span[subform]");
    if (abrir) {
      if ($span.find("i.glyphicon-plus").length > 0) {
        $span.click();
      }
    } else {
      if ($span.find("i.glyphicon-minus").length > 0) {
        $span.click();
      }
    }
  });
}

function scrollToElement(selector) {
  const $el = $(selector);
  if ($el.length) {
    $("html, body").animate(
      {
        scrollTop: $el.offset().top,
      },
      800
    );
  }
}
/**
 * Hace que las filas de un grid sean seleccionables.
 *
 * - Agrega la clase `grid-row-selectionable` a cada fila del grid.
 * - Si se pasa `data`, asigna ese objeto como `.data("item")` en la fila.
 * - Si no se pasa, toma los valores actuales del grid usando `$grid.getValue()`.
 * - Al hacer clic en una fila, se marca con la clase `grid-row-selected`
 *   y se dispara el evento `row-selected` con el objeto `item`.
 *
 * @param {string} id - El ID del grid (sin `#`).
 * @param {Array<Object>} [data=null] - Datos opcionales para asignar a cada fila.
 *
 * @fires row-selected - Se dispara al seleccionar una fila,
 *   enviando `{ item: <Object> }`.
 */
function makeGridSelectionable(id, data = null) {
  let $grid = $("#" + id);
  let $rows = $grid.find(".pmdynaform-grid-row");

  $rows.each(function (index, row) {
    let $row = $(row);
    $row.addClass("grid-row-selectionable");

    let datosFila = data ? data[index] : null;

    $row.data("item", datosFila || null);
    $row.data("index", index);
  });

  $rows.off("click").on("click", function () {
    let $row = $(this);
    let index = $row.data("index");

    $rows.removeClass("grid-row-selected");
    $row.addClass("grid-row-selected");

    let item = $row.data("item");

    if (!item) {
      let currentValues = $grid.getValue();
      item = currentValues[index] || null;
    }

    $grid.trigger("row-selected", {
      item: item,
      index: index,
    });
  });
}

function makeControlSelectionable(selector) {
  if (!selector) return;
  if (!Array.isArray(selector)) {
    selector = [selector];
  }
  selector.forEach(sel => {
    //POner la clase cell-selectionable
    $(sel + " .pmdynaform-field-control").addClass("cell-selectionable");
    //Agregar listener
    $(sel).off("click").on("click", function () {
      //$(this).toggleClass("cell-selected");
      let value = $(this).hasClass("cell-selected") ? $(this).text() : null;
      $(this).trigger("cell-selected", { value: value });
    });
  });
}
function getValueGridSeleccionable(id) {
  let datos = getObjectValueGrid(id) || [];
  let resultado = [];
  let rows = $("#" + id + " .pmdynaform-grid-row.grid-row-selectionable");
  let containsData = false;
  rows.each(function (rowIndex, row) {
    let obj = $(row).data("item") || null;
    if (obj) {
      containsData = true;
    }
    resultado.push(obj);
  });
  return containsData ? resultado : datos;
}
/**
 * Intercepta los clics en los enlaces dentro de un grid específico.
 * Al hacer clic en un enlace, previene la acción por defecto
 * y dispara un evento personalizado `link-clicked` con la URL y datos del enlace.
 *
 * @param {*} gridId - El ID del grid (sin `#`).
 *
 * @fires link-clicked - Se dispara al hacer clic en un enlace,
 *   enviando `{ url: <string>, posicion: <number>, id: <string> }`.
 */
function interceptarEnlacesEnGrid(gridId) {
  $("#" + gridId).on("click", "a", function (e) {
    e.preventDefault();
    let url = $(this).attr("href");
    let id = $(this).attr("id");
    const matches = [...id.matchAll(/\[(.*?)\]/g)].map((m) => m[1]);
    if (url) {
      let position = matches[1] ? parseInt(matches[1], 10) : null;
      position -= 1; // pasamos a base 0
      let idValue = matches[2] || null;
      let item = $("#" + gridId).getValue()[position];
      // Disparamos el evento personalizado
      // Aquí puedes manejar la lógica para interceptar el enlace
      $("#" + gridId).trigger("link-clicked", {
        url: url,
        position: position,
        id: idValue,
        item: item,
      });
    }
  });
}

function activarGridControls(grid) {
  $("#" + grid)
    .find("input, select, textarea")
    .prop("disabled", false);
}

function filtrarGrid({ gridId, filtros = [] }) {
  let $grid = $("#" + gridId);
  let allData = getValueGridSeleccionable(gridId) || [];
  let filas = $grid.find(".pmdynaform-grid-row");
  let posAOcultar = [];
  // Filtramos los datos según los filtros proporcionados
  allData.forEach((item, index) => {
    let ocultar = false;
    filtros.forEach(filtro => {
      let value = getValueByPath(item, filtro.key, "").toString().toLowerCase();
      let filterValue = filtro.value.toString().toLowerCase();
      let partial = filtro.parcial || false;
      if (filtro.value != null && filtro.value !== "") {
        if (partial) {
          if (!value.includes(filterValue)) {
            ocultar = true;
          }
        } else {
          if (value != filterValue) {
            ocultar = true;
          }
        }
      }

    });
    if (ocultar) posAOcultar.push(index); // base 0
  });
  // Mostramos todas las filas primero
  filas.show();
  // Ocultamos las filas que no cumplen los filtros
  posAOcultar.forEach((pos) => {
    filas.eq(pos).hide(); // base 0 en jQuery
  });
}

function interceptarCeldasEnGrid(gridId, className = "pmdynaform-field") {
  $("#" + gridId).on("click", "div[id] ." + className, function (e) {
    e.preventDefault();
    let id = $(this).attr("id");
    const matches = [...id.matchAll(/\[(.*?)\]/g)].map((m) => m[1]);

    let position = matches[1] ? parseInt(matches[1], 10) : null;
    position = position ? position - 1 : null; // base 0
    let idValue = matches[2] || null;

    let item = $("#" + gridId).getValue()[position] ?? null;

    $("#" + gridId).trigger("cell-clicked", {
      position: position,
      id: idValue,
      item: item,
    });
  });
}

/**
 * 
 * Configura un listener para cambios en los campos de un grid específico.
 * Al detectar un cambio, ejecuta el callback proporcionado con detalles del evento.
 * 
 * @param {*} gridId  - El ID del grid (sin `#`).
 * @param {*} callback - Función a ejecutar al cambiar un campo, recibe:
 *   - `e`: El evento del cambio.
 *  - `position`: La posición (fila) del campo modificado (base 0).
 *  - `idValue`: El ID válido del campo modificado.
 * - `returnid`: El ID completo del campo modificado (con caracteres escapados).
 * - `newValue`: El nuevo valor del campo modificado.
 * 
 */
function setOnChangeGrid(gridId, callback, cleanPastEvents = false) {
  if (cleanPastEvents) {
    $("#" + gridId).off("change");
  }

  $("#" + gridId).on("change", function (e) {
    let id = e.target.id;
    let returnid = id.replace(/([ #;?%&,.+*~\':"!^$[\]()=>|\/@])/g, "\\$1");
    const matches = [...id.matchAll(/\[(.*?)\]/g)].map((m) => m[1]);
    let position = matches[1] ? parseInt(matches[1], 10) : null;
    position = position ? position - 1 : null; // base 0
    let idValue = matches[2] || null;

    // Disparamos el callback con el evento y el valor nuevo
    callback(e, position, idValue, returnid, e.target.value || null);
  });
  $("#" + gridId).onAddRow(function (newArrayRow, gridObject, indexAdd) {
    callback(null, indexAdd, null, null, newArrayRow);
  });
  $("#" + gridId).onDeleteRow(function (oGrid, aRow, rowIndex) {
    callback(null, rowIndex, null, null, aRow);
  });
}

function setTitleGrid({ gridId, mapTitulos = {} }) {
  let $grid = $("#" + gridId);
  let headers = $grid.find(".row.pmdynaform-grid-thead span.title-column");
  Object.entries(mapTitulos).forEach(([colIndex, nuevoTitulo]) => {
    let $header = headers.eq(colIndex);
    if ($header.length) {
      $header.text(nuevoTitulo);
      $header.attr("title", nuevoTitulo);
    }
  });
}

function findInGrid({ gridId, fieldId, valueToFind, byTitulos = false }) {
  let datos = getObjectValueGrid(gridId, byTitulos) || [];
  let encontrado = null;
  for (let i = 0; i < datos.length; i++) {
    let fila = datos[i];
    if (fieldId) {
      if (
        fila[fieldId]?.toString().toLowerCase() ==
        valueToFind.toString().toLowerCase()
      ) {
        encontrado = { index: i, data: fila };
        break;
      }
    } else {
      // Buscar en todas las propiedades
      for (let key in fila) {
        if (
          fila[key]?.toString().toLowerCase() ==
          valueToFind.toString().toLowerCase()
        ) {
          encontrado = { index: i, data: fila };
          break;
        }
      }
    }
  }
  return encontrado;
}


function setGrid(grid, rowIndex, values) {
  Object.entries(values).forEach(([col, value]) => {
    $(grid).setValue(value, rowIndex + 1, Number(col));
  });
}


function findInGrid2({ gridId, callback, byTitulos = false }) {
  const datos = getObjectValueGrid(gridId, byTitulos) || [];

  for (let i = 0; i < datos.length; i++) {
    const fila = datos[i];
    if (callback(fila, i, datos)) {
      return { index: i, data: fila };
    }
  }

  return undefined;
}

function deleteRowWhere({ gridId, callback, byTitulos = false }) {
  let datos = getObjectValueGrid(gridId, byTitulos) || [];
  let count = 0;
  for (let i = datos.length - 1; i >= 0; i--) {
    let fila = datos[i];
    if (callback(fila, i)) {
      $("#" + gridId).deleteRow(i + 1); // base 1
      count++;
    }
  }
  return count;
}

function getCalculatedGridValue({ gridId, callback, byTitulos = false, initialValue = 0 }) {
  const datos = getObjectValueGrid(gridId, byTitulos) || [];

  if (datos.length === 0) return initialValue;

  return datos.reduce((acc, fila, index) => {
    return callback(acc, fila, index);
  }, initialValue);
}
function getJsonValue(value) {
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch (e) {
      return null;
    }
  }
  return value;
}

function deleteWithRow(selectors) {
  if (selectors && !Array.isArray(selectors)) {
    selectors = [selectors];
  }
  selectors.forEach(function (selector) {
    $(selector).closest(".pmdynaform-field.row.show-grid").remove();
  });
}

function deleteField(selectors) {
  if (selectors && !Array.isArray(selectors)) {
    selectors = [selectors];
  }
  if (selectors)
    selectors.forEach(function (selector) {
      $(selector).parent().remove();
    });
}

function deleteLabelWithForms(selectorLabelArray) {
  if (!Array.isArray(selectorLabelArray)) {
    selectorLabelArray = [selectorLabelArray];
  }
  selectorLabelArray.forEach((selectorLabel) => {
    const label = $(selectorLabel);
    const span = label.find(".subtitulo");

    // Eliminamos el label
    label.closest(".pmdynaform-field.row.show-grid").remove();

    // Recorremos sus subformularios y los ocultamos o mostramos
    const subforms = span.attr("subform");
    if (subforms) {
      subforms.split("|").forEach((id) => {
        const element = $("#" + id);
        const $container = element.closest(".pmdynaform-field.row.show-grid");
        $container.remove();
      });
    }
  });
}

function setControlListener(idArray, event, callback) {
  if (!idArray || !event || !callback) return;
  if (typeof callback !== "function") return;
  if (Array.isArray(idArray) === false) {
    idArray = [idArray];
  }
  idArray.forEach(function (id) {
    const $input = $("#" + id).find("input, select, textarea");
    $input.on(event, function (e) {
      callback(e, id);
    });
  });

}

function NumberSafe(v) {
  if (v == null || v === "") return 0;

  let s = String(v).trim();

  // Detectar si hay decimal
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");

  let decimalPos =
    lastComma > lastDot ? lastComma : lastDot > lastComma ? lastDot : -1;

  if (decimalPos !== -1) {
    // Separar parte entera y decimal
    const integerPart = s.substring(0, decimalPos).replace(/[.,]/g, "");
    const decimalPart = s.substring(decimalPos + 1).replace(/[.,]/g, "");
    s = integerPart + "." + decimalPart;
  } else {
    // No hay parte decimal → solo limpiar miles
    s = s.replace(/[.,]/g, "");
  }

  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

function generarIDUnico(cant, existentes = []) {
  const caracteres =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let id;
  do {
    id = "";
    for (let i = 0; i < cant; i++) {
      id += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
    }
  } while (existentes.includes(id));
  return id;
}
/**
 * Oculta las columnas especificadas en los grids dados.
 * @param {Array} grids - Los IDs de los grids.
 * @param {Array} columnas - Los índices de las columnas a ocultar.
 */
function ocultarColumnas(grids, columnas) {
  if (!Array.isArray(grids)) {
    grids = [grids];
  }
  if (!Array.isArray(columnas)) {
    columnas = [columnas];
  }

  grids.forEach((sel) => {
    columnas.forEach((col) => {
      $("#" + sel).hideColumn(col);
    });
  });
}

async function getUsuarioAprobador(tipo, valor, generador = null) {
  let res = await getAsyncDatos({
    url: "/sysworkflow/es/3zurich/beesmartec/services/bpm4/core_admin-panel/usersApi.php",
    method: "POST",
    params: {
      action: "aprobadorLOA",
    },
    body: {
      tipo: tipo,
      generador: generador || caseData?.tri_user_analista || "",
      valor: valor,
      linea: caseData?.frm_id_ramo || "",
    },
    type: "form",
  });
  if (res.status === "ok") {
    console.log("Aprobadores obtenidos:", res.data);
    return res.data;
  } else {
    showAlert({
      type: "error",
      message: res.msg || "No se pudieron obtener los aprobadores.",
    });
    return null;
  }
}
function reloadFrame(params) {
  const iframe = window.parent.document.querySelectorAll("iframe")[0];

  if (iframe) {
    let url = new URL(iframe.src);

    // Agregar o modificar parámetros
    if (params && typeof params === "object") {
      Object.keys(params).forEach(key => {
        url.searchParams.set(key, params[key]);
      });
    }

    iframe.src = url.toString();
  }
}

$(document).ready(function () {
  // Toggle click de subtítulos (actualiza estado activo)
  $(".subtitulo")
    .css("cursor", "pointer")
    .on("click", function () {
      const tabId = $("#buttonGroup .btn-toggle-pestania.active").attr("id");
      const $icon = $(this)
        .find(".glyphicon")
        .toggleClass("glyphicon-plus glyphicon-minus");

      $(this)
        .attr("subform")
        .split("|")
        .forEach((id) => {
          const $container = $("#" + id).closest(
            ".pmdynaform-field.row.show-grid"
          );
          $container.toggle("slow");
        });
    });
  $(".subtitulo").click();
  if (caseData?.tri_hasOverdueBalance) {
    showAlert({
      type: "warning",
      message: "El cliente posee cuotas por pagar.",
    })
  }
  const mensajesCancelacion = window.top?._mensaje_cancelacion || [];
  if (mensajesCancelacion) {
    if (typeof mensajesCancelacion === "string") {
      showAlert({
        type: "warning",
        message: mensajesCancelacion,
      });
    } else {
      mensajesCancelacion.forEach(msg => {
        if (typeof msg === "string") {
          showAlert({
            type: "warning",
            message: msg,
          });
        } else {
          showAlert({
            type: msg.type || "warning",
            message: msg.message || "Mensaje de advertencia.",
          });
        }
      });
    }
  }
  ejeuctarTrigger("41907097569cbf11b64b3f3024070767");
});

$("form")
  .first()
  .on("submit", function (e) {
    console.log("Submit interceptado");
    e.preventDefault(); // evita el envío automático

    // ====== EJECUTAR VALIDACIONES REGISTRADAS ======
    let erroresValidacion = [];

    window.validacionesSubmit = window.validacionesSubmit || [];
    // Ejecutar todas las validaciones registradas
    for (let validacion of window.validacionesSubmit) {
      try {
        let resultado = validacion();
        if (resultado && resultado.error) {
          erroresValidacion.push(resultado.mensaje || "Error en validación");
        }
      } catch (err) {
        console.error("Error en validación:", err);
        erroresValidacion.push("Error en validación: " + err.message);
      }
    }

    // Si hay errores, mostrar el primero y detener
    if (erroresValidacion.length > 0) {
      showAlert({
        type: "error",
        message: erroresValidacion[0],
      });
      return;
    }

    let requeridosFaltantes = validarFormularioRequeridos();
    if (requeridosFaltantes.length > 0) {
      showAlert({
        type: "error",
        message: 'El campo "' + requeridosFaltantes[0] + '" es requerido.',
      });
      return; // Detener el envío si hay campos faltantes
    }
    let form = $("form").first();
    if (form.attr('action').includes('cases_SaveData')) {
      // Cambiar la acción
      form.attr(
        "action",
        "/sysworkflow/es/3zurich/beesmartec/services/bpm4/task_redirector.php"
      );
    }

    form.attr("enctype", "multipart/form-data");

    console.log("Método:", form.attr("method"));
    console.log("Acción:", form.attr("action"));

    // Enviar manualmente SIN volver a disparar el evento
    // Recorrer _archivosInterceptados y crear inputs file dinámicos
    if (window._archivosInterceptados) {
      Object.keys(window._archivosInterceptados).forEach((key) => {
        let archivos = window._archivosInterceptados[key];
        archivos.forEach((archivo, index) => {
          // Crear un input file oculto
          let input = document.createElement("input");
          input.type = "file";
          input.name = `archivos[${key}][${index}]`;
          input.files = createFileList(archivo.file); // helper para poner File en input
          input.style.display = "none";
          form[0].appendChild(input);
        });
      });
    }

    // Función helper para crear un FileList a partir de un File
    function createFileList(file) {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      return dataTransfer.files;
    }

    let task_id_input = document.createElement("input");
    task_id_input.type = "hidden";
    task_id_input.name = "task_id";
    task_id_input.value = taskData?.id || "";
    form[0].appendChild(task_id_input);
    showLoader(true);
    form[0].submit();
  });

function setOnFormSubmit(func) {
  window.validacionesSubmit = window.validacionesSubmit || [];
  window.validacionesSubmit.push(func);
}

$("form")
  .first()
  .setOnSubmit(function () {
    return false; // Evita que se envíe realmente
  });

async function saveForm(
  id_form = null,
  successMessage = "Formulario guardado exitosamente.",
  errorMessage = "Error al guardar el formulario. Intente ingresar nuevamente al caso.",
  jsonBody = null,
  sl = true
) {
  let action =
    "/sysworkflow/es/3zurich/beesmartec/services/bpm4/task_redirector.php";
  let formData = null;
  if (id_form) {
    formData = buildFormDataFromDiv("#" + id_form);
  } else {
    if (jsonBody && typeof jsonBody === 'object' &&
      !Array.isArray(jsonBody)) {
      formData = buildFormDataFromJson(jsonBody);
    } else {
      formData = new FormData($("form").first()[0]);
    }
  }

  if ($("form").first().attr("id") == "36368426168c849d6f2fa81084913273") {
    showAlert({
      type: "warning",
      message: "El formulario está en modo solo lectura. No se pueden guardar cambios.",
    });
    $("button[title='Guardar formulario']").remove();
    return;
  }
  //let inputs = Array.from(formData.entries());
  //if (inputs.length === 0) return;

  // Construir FormData
  formData.append("action", action);
  formData.append("method", "POST");
  formData.append("dynaform_option", "save");
  formData.append("task_id", taskData?.id || "");
  if (!formData.get("__DynaformName__")) {
    let nombreDynaform = $("[name='__DynaformName__']").val() || "default";

    if (typeof nombreDynaform === "string" && nombreDynaform.includes("_")) {
      nombreDynaform = nombreDynaform.replace(/_[^_]*$/, "_" + id_form);
    }
    formData.append("__DynaformName__", nombreDynaform);
  }

  // Agregar archivos interceptados
  if (window._archivosInterceptados) {
    Object.keys(window._archivosInterceptados).forEach((key) => {
      let archivos = window._archivosInterceptados[key];
      archivos.forEach((archivo, index) => {
        formData.append(`archivos[${key}][${index}]`, archivo.file);
      });
    });
  }
  if(sl)showLoader(true);
  try {
    let response = await fetch(action, {
      method: "POST",
      body: formData,
    });
    showLoader(false);

    if (!response.ok) {
      console.error("Error HTTP:", response.status);
      showAlert({
        type: "error",
        message:
          "Error al guardar el formulario. Intente ingresar nuevamente al caso.",
      });
      return false;
    }
    const data = await response.text();
    console.log("Formulario guardado exitosamente:", data);

    if (successMessage) showAlert({
      type: "success",
      message: successMessage,
    });

    return true;
  } catch (error) {
    showLoader(false);
    console.error("Error al guardar el formulario:", error);
    showAlert({
      type: "error",
      message: errorMessage,
    });
    return false;
  }
}

function buildFormDataFromDiv(divSelector) {
  const $div = $(divSelector);
  if ($div.length === 0) return null;

  const formData = new FormData();

  $div.find("input, select, textarea").each(function () {
    const $el = $(this);
    const name = $el.attr("name");
    if (!name) return; // saltar si no tiene name

    if ($el.is(":checkbox")) {
      formData.append(name, $el.is(":checked") ? $el.val() : "");
    } else if ($el.is(":radio")) {
      if ($el.is(":checked")) formData.append(name, $el.val());
    } else {
      formData.append(name, $el.val());
    }
  });

  return formData;
}

function buildFormDataFromJson(json) {
  const formData = new FormData();

  function appendValue(key, value) {

    // Valores nulos o indefinidos
    if (value === null || value === undefined) {
      formData.append(key, '');
      return;
    }

    // Archivos y Blob
    if (value instanceof File || value instanceof Blob) {
      formData.append(key, value);
      return;
    }

    // Fechas
    if (value instanceof Date) {
      formData.append(key, value.toISOString());
      return;
    }

    // Arrays
    if (Array.isArray(value)) {
      if (value.length === 0) {
        formData.append(key, '[]');
        return;
      }

      value.forEach((item, index) => {
        appendValue(`${key}[${index}]`, item);
      });

      return;
    }

    // Objetos multinivel
    if (typeof value === 'object') {
      const entries = Object.entries(value);

      if (entries.length === 0) {
        formData.append(key, '{}');
        return;
      }

      entries.forEach(([childKey, childValue]) => {
        appendValue(`${key}[${childKey}]`, childValue);
      });

      return;
    }

    // Valores primitivos: string, number y boolean
    formData.append(key, String(value));
  }

  if (json === null || typeof json !== 'object' || Array.isArray(json)) {
    throw new TypeError('El parámetro debe ser un objeto JSON válido.');
  }
  const formJson = {
    form: json
  };

  Object.entries(formJson).forEach(([key, value]) => {
    appendValue(key, value);
  });

  return formData;
}

function limpiarInputsFile(selectores) {
  if (!Array.isArray(selectores)) {
    selectores = [selectores];
  }
  selectores.forEach((selector) => {
    const $input = $(selector);
    $input
      .find('.pmdynaform-mfile li[data-action="delete"] a')
      .each(function () {
        $(this).click();
      });
    const isId = $input.attr("id");
    if (isId) {
      delete window._archivosInterceptados?.[isId];
      $(isId + " input[type='file']").val("");
    }
  });
}

function getUploadesFiles(id) {
  const input = $("#" + id).getInfo();
  const files = window._archivosInterceptados?.[id] || [];
  const data = input?.data?.value || [];
  files.forEach((archivo, index) => {
    let nombre = archivo.name;
    let existe = data.some((f) => f.name === nombre);
    if (!existe) {
      delete window._archivosInterceptados[id][index];
    }
  });
  window._archivosInterceptados[id] = files.filter((archivo) => archivo != null);
  return files.filter((archivo) => archivo != null);
}
document.addEventListener(
  "input",
  function (e) {
    if (e.target.type === "file") {
      let files = e.target.files;
      if (!files || files.length === 0) return;
      // Encontrar el div padre más cercano que tenga un id
      let parentDiv = e.target.closest("div[id]");
      if (!parentDiv) {
        console.warn("No se encontró un div con id para este input.");
        return;
      }

      let parentId = parentDiv.id;
      if (!window._archivosInterceptados) {
        window._archivosInterceptados = {};
      }

      // Clonar los archivos en un array propio
      let archivosClonados = window._archivosInterceptados[parentId] || [];
      for (let i = 0; i < files.length; i++) {
        if (!archivosClonados.some((a) => a.name === files[i].name && a.size === files[i].size && a.lastModified === files[i].lastModified)) {
          archivosClonados.push({
            name: files[i].name,
            size: files[i].size,
            type: files[i].type,
            lastModified: files[i].lastModified,
            file: files[i], // mantienes la referencia al File real
          });
        }
      }
      // Guardar los archivos en el objeto global
      window._archivosInterceptados[parentId] = archivosClonados;

      const idVariable = window.archivosMultipleFile?.[parentId];

      if (idVariable) {
        const nombres = archivosClonados.map(a => a.name).join(" | ");
        $("#" + idVariable).setValue(nombres);
        window.mostrarNombresMultipleFile?.(parentId);
      }

      console.log("Interceptado antes de PM:", archivosClonados);
      console.log("Guardado en _archivosInterceptados con clave:", parentId);
      console.log(window._archivosInterceptados);

      /*setTimeout(function () {
        getUploadesFiles(parentId);
      }, 500);*/
      // Evita que llegue al listener de PM
      //e.stopImmediatePropagation();
      //e.preventDefault();
    }
  },
  true
);
// fase capture
/* Antes
$(".pmdynaform-field-multipleFile").each(function () {

  let $contenedor = $(this);

  const observer = new MutationObserver(function (mutationsList) {

    let huboCambios = false;
    let tipoCambio = "";

    mutationsList.forEach(function (mutation) {

      mutation.addedNodes.forEach(function (node) {

        let $node = $(node);

        if (
          $node.hasClass("pmdynaform-mfile") ||
          $node.find(".pmdynaform-mfile").length > 0
        ) {

          huboCambios = true;
          tipoCambio = "agregado";
        }

      });

      mutation.removedNodes.forEach(function (node) {

        let $node = $(node);

        if (
          $node.hasClass("pmdynaform-mfile") ||
          $node.find(".pmdynaform-mfile").length > 0
        ) {

          huboCambios = true;
          tipoCambio = "eliminado";
        }

      });

    });

    if (huboCambios && tipoCambio === "eliminado") {


      let divPadre = $contenedor.closest("div[id]");
      console.log("Archivo eliminado, actualizando estado en:", divPadre.attr("id"));
      setTimeout(function () {
        getUploadesFiles(divPadre.attr("id"));
      }, 300);
    }

  });

  observer.observe(this, {
    childList: true,
    subtree: true
  });

});*/
$(".pmdynaform-field-multipleFile").each(function () {

  let $contenedor = $(this);

  const observer = new MutationObserver(function (mutationsList) {

    let huboCambios = false;
    let tipoCambio = "";

    mutationsList.forEach(function (mutation) {

      mutation.addedNodes.forEach(function (node) {
        let $node = $(node);

        if (
          $node.hasClass("pmdynaform-mfile") ||
          $node.find(".pmdynaform-mfile").length > 0
        ) {
          huboCambios = true;
          tipoCambio = "agregado";
        }
      });

      mutation.removedNodes.forEach(function (node) {
        let $node = $(node);

        if (
          $node.hasClass("pmdynaform-mfile") ||
          $node.find(".pmdynaform-mfile").length > 0
        ) {
          huboCambios = true;
          tipoCambio = "eliminado";
        }
      });

    });

    if (huboCambios) {

      let divPadre = $contenedor.closest("div[id]");
      let id = divPadre.attr("id");

      console.log("Cambio detectado:", tipoCambio, id);

      setTimeout(function () {


        if (tipoCambio === "eliminado") {
          getUploadesFiles(id);

          const idVariable = window.archivosMultipleFile?.[id];

          if (idVariable) {

            const archivosRestantes = window._archivosInterceptados?.[id] || [];

            const nombres = archivosRestantes.map(a => a.name).join(" | ");

            $("#" + idVariable).setValue(nombres);

            console.log("Archivos restantes:", nombres);

            window.mostrarNombresMultipleFile?.(id);

          }
        }

      }, 300);
    }

  });

  observer.observe(this, {
    childList: true,
    subtree: true
  });

});
function crearBotonReload() {
  const $btnContainer = $(
    `<div class="btn-reload-frame" title="Recargar Frame"> 
    </div>`
  );
  const $btnReload = $('<button type="button" title="Recargar formulario"><i class="fas fa-sync-alt"></i></button>');
  const $btnSave = $('<button type="button" title="Guardar formulario"><i class="fas fa-save"></i></button>');
  //Crearlo con position sticky al fondo a la derecha
  $btnContainer.css({
    position: "fixed",
    top: "50%",
    right: "20px",
    "z-index": 1000,
    padding: "10px 15px",
    display: "flex",
    "flex-direction": "column",
    gap: "10px",
  });
  $btnReload.css({
    padding: "10px 15px",
    "background-color": "#007bff",
    color: "white",
    border: "none",
    "border-radius": "5px",
    cursor: "pointer",
    "box-shadow": "0 2px 6px rgba(0,0,0,0.3)",
    "font-size": "35px",
  });
  $btnSave.css({
    padding: "10px 15px",
    "background-color": "#28a745",
    color: "white",
    border: "none",
    "border-radius": "5px",
    cursor: "pointer",
    "box-shadow": "0 2px 6px rgba(0,0,0,0.3)",
    "font-size": "35px",
  });

  if (PMDynaform.getActiveProject().model.attributes.items[0]?.mode != "disabled") {
    $btnContainer.append($btnSave);
  }
  $btnContainer.append($btnReload);
  $btnReload.on("click", function () {
    showLoader(true);
    reloadFrame();
  });
  $btnSave.on("click", async function () {
    showLoader(true);
    const success = await saveForm();
    showLoader(false);
  });
  if ($(window.parent.document.body).find('.btn-reload-frame').length) {
    $(window.parent.document.body).find('.btn-reload-frame').remove();
  }
  $(window.parent.document.body).append($btnContainer);
  if (!$(window.parent.document.head).find('link[href="/lib/font-awesome/6.5.1/all.min.css"]').length) {
    $(window.parent.document.head).append(
      '<link rel="stylesheet" type="text/css" href="/lib/font-awesome/6.5.1/all.min.css">'
    );
  }
  const iframe = window.parent.document.querySelectorAll("iframe")[0];

  function ajustarAlturaIframe() {
    if (!iframe) return;
    const rect = iframe.getBoundingClientRect();
    const espacioDisponible = window.parent.innerHeight - rect.top - 35;

    iframe.style.height = espacioDisponible + "px";
  }

  ajustarAlturaIframe();
  window.parent.addEventListener("resize", ajustarAlturaIframe);

  const parentWindow = window.parent;

  (function () {
    const pushState = parentWindow.history.pushState;
    const replaceState = parentWindow.history.replaceState;

    function emitirCambio() {
      parentWindow.dispatchEvent(new Event("routechange"));
    }

    parentWindow.history.pushState = function () {
      pushState.apply(this, arguments);
      emitirCambio();
    };

    parentWindow.history.replaceState = function () {
      replaceState.apply(this, arguments);
      emitirCambio();
    };

    parentWindow.addEventListener("popstate", emitirCambio);
  })();
  window.parent.addEventListener("routechange", () => {
    const btn = window.parent.document.querySelector(".btn-reload-frame");
    if (btn) btn.remove();
  });
}

function actualizarRegistroGrid({ aData, indexRow, idGrid }) {
  aData.forEach((data, index) => {
    let indexBase1 = index + 1;
    $("#" + idGrid).setValue(data.value, indexRow, indexBase1);
  });
}
crearBotonReload();

async function guardarPDFFromHtml(
  htmlContent,
  fileName = "documento.pdf",
  selectorInputFile,
  download = true
) {
  if (!htmlContent || !fileName || htmlContent.trim() === "") {
    console.warn("Contenido HTML vacío. No se generará el PDF.");
    return;
  }

  // 1. Abrir nueva ventana
  const win = window.open("", "_blank", "width=900,height=1100");

  // 2. Insertar el HTML y recursos necesarios
  win.document.write(`
    <html>
      <head>
        <title>${fileName}</title>

        <!-- Cargar html2pdf.js -->
        <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>

        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            background: white;
          }
        </style>
      </head>
      <body>
        <div id="content">${htmlContent}</div>
      </body>
    </html>
  `);

  win.document.close();

  // 3. Esperar a que la ventana termine de renderizar
  win.onload = async () => {
    const cont = win.document.getElementById("content");

    const opt = {
      margin: 10,
      filename: fileName,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "letter", orientation: "portrait" },
    };

    await new Promise((resolve) => setTimeout(resolve, 1000)); // espera 1 segundo

    if (download) await html2pdf().set(opt).from(cont).save(); // descarga el PDF
    if (document.querySelector(selectorInputFile + " input[type='file']")) {
      await html2pdf().set(opt).from(cont).outputPdf("blob");
    }

    // 4. Cerrar la ventana (opcional)
    win.close();
  };
}

function numericoyDosDecimales(campos) {
  campos.forEach(function (campo) {
    $(campo)
      .on("input", function () {
        let valor = this.value;

        // Solo números y punto
        valor = valor.replace(/[^0-9.]/g, "");

        // Permitir solo un punto decimal
        valor = valor.replace(/(\..*)\./g, "$1");

        // Limitar a 2 decimales
        if (valor.includes(".")) {
          let partes = valor.split(".");
          partes[1] = partes[1].substring(0, 2);
          valor = partes.join(".");
        }

        this.value = valor;
      })
      .on("blur", function () {
        let valor = this.value.trim();

        if (valor === "") return;

        let numero = parseFloat(valor);

        if (!isNaN(numero)) {
          this.value = numero.toFixed(2);
        }
      });
  });
}

function vigilarYBloquearChecks() {

  let intervalo = setInterval(function () {

    if ($(".solicita-doc-rt").length > 0) {

      //Bloquear inmediatamente
      $(".solicita-doc-rt")
        .prop("disabled", true)
        .css("cursor", "not-allowed");

      $(".pmdynaform-grid-newitem").prop("disabled", true);
      $(".remove-row").hide();

    }

  }, 200); // más rápido (0.2 segundos)

}

function traducirErroresArchivos(campos) {
  setInterval(function () {
    campos.forEach(function (campo) {
      const contenedor = $("#" + campo.id);

      contenedor.find(".progress-bar").each(function () {
        const texto = $(this).text().trim();

        if (texto.indexOf("File size exceeds the allowable limit") !== -1) {
          $(this).text(campo.mensajeTamano);
        }

        if (texto.indexOf("Invalid file format") !== -1) {
          $(this).text(campo.mensajeTipo);
        }
      });
    });
  }, 300);
}

function traducirErroresArchivosGlobal() {

  setInterval(function () {

    $(".pmdynaform-field-multipleFile").each(function () {

      const contenedor = $(this);
      const inputFile = contenedor.find('input[type="file"]');

      // =========================
      // TAMAÑO MÁXIMO
      // =========================
      let maxSize =
        inputFile.attr("data-size") ||
        inputFile.attr("data-file-max-size") ||
        inputFile.data("size") ||
        inputFile.data("file-max-size") ||
        contenedor.attr("data-size") ||
        contenedor.attr("data-file-max-size") ||
        "";

      // =========================
      // EXTENSIONES PERMITIDAS
      // =========================
      let extensiones =
        inputFile.attr("accept") ||
        inputFile.data("extensions") ||
        "";

      // limpiar extensiones
      if (extensiones) {
        extensiones = extensiones
          .replace(/\./g, "")
          .toUpperCase();
      }

      contenedor.find(".progress-bar").each(function () {

        let texto =
          $(this).text().trim();

        let match =
          texto.match(
            /limit of (.*)/i
          );

        let sizeDetectado =
          match
            ? match[1]
            : "";

        // =========================
        // ERROR TAMAÑO
        // =========================

        if (texto.includes("File size exceeds the allowable limit")) {
          let mensaje = "El archivo supera el tamaño permitido";

          if (sizeDetectado) {
            mensaje += " (" + sizeDetectado + ")";
          }

          //console.log("Tamaño máximo detectado:", sizeDetectado );

          $(this).text(mensaje);

        }

        // =========================
        // ERROR FORMATO
        // =========================

        if (texto.includes("Invalid file format")) {

          let mensaje = "Formato de archivo no permitido";

          if (extensiones) {
            mensaje +=
              ". Permitidos: " +
              extensiones;
          }

          $(this).text(mensaje);
        }
      });
    });

  }, 300);
}

traducirErroresArchivosGlobal();

//drag y drop para lso multipleFile
$(document).ready(function () {

  window._archivosInterceptados = window._archivosInterceptados || {};

  $(".pmdynaform-field-multipleFile").each(function () {

    const multifile = $(this);

    // ID dinámico
    const fieldId =
      multifile.attr("id");

    // input real
    const inputReal =
      multifile.find(
        'input[type="file"]'
      );

    if (!inputReal.length) {
      return;
    }

    // evitar doble init
    if (
      multifile.data(
        "dragdrop-init"
      )
    ) {
      return;
    }

    multifile.data(
      "dragdrop-init",
      true
    );

    // estilos
    multifile.css({
      border:
        "2px dashed #1f67b3",
      borderRadius: "12px",
      padding: "15px",
      textAlign: "center",
      background: "#fafafa",
      transition: "0.3s",
      marginBottom: "15px"
    });

    // mensaje
    if (
      multifile.find(
        ".global-drop-message"
      ).length === 0
    ) {

      multifile.prepend(`
                <div class="global-drop-message">

                    <div style="
                        font-size:18px;
                        font-weight:bold;
                        color:#1f67b3;
                    ">
                        Arrastra archivos aquí
                    </div>

                    <div style="
                        color:#666;
                        margin-top:5px;
                    ">
                        o haz clic para seleccionar
                    </div>

                </div>
            `);
    }

    // dragover
    multifile.on(
      "dragover",
      function (e) {

        e.preventDefault();
        e.stopPropagation();

        multifile.css({
          background:
            "#eef5ff",
          border:
            "2px dashed #0d4ea6"
        });

      }
    );

    // dragleave
    multifile.on(
      "dragleave",
      function (e) {

        e.preventDefault();
        e.stopPropagation();

        multifile.css({
          background:
            "#fafafa",
          border:
            "2px dashed #1f67b3"
        });

      }
    );

    // DROP
    multifile.on(
      "drop",
      function (e) {

        e.preventDefault();
        e.stopPropagation();
        console.log("Archivos soltados en campo:", fieldId);
        multifile.css({
          background:
            "#fafafa",
          border:
            "2px dashed #1f67b3"
        });

        const archivos =
          e.originalEvent
            .dataTransfer.files;

        if (
          !archivos ||
          !archivos.length
        ) {
          return;
        }

        console.log("Si hubo archivps:", archivos);
        // =========================
        // GUARDAR DINÁMICO
        // =========================

        let archivosClonados = window._archivosInterceptados[fieldId] || [];
        for (let i = 0; i < archivos.length; i++) {
          if (!archivosClonados.some((a) => a.name === archivos[i].name && a.size === archivos[i].size && a.lastModified === archivos[i].lastModified)) {
            archivosClonados.push({
              name: archivos[i].name,
              size: archivos[i].size,
              type: archivos[i].type,
              lastModified: archivos[i].lastModified,
              file: archivos[i], // mantienes la referencia al File real
            });
          }
        }
        // Guardar los archivos en el objeto global
        window._archivosInterceptados[fieldId] = archivosClonados;


        const idVariable = window.archivosMultipleFile?.[fieldId];

        console.log("ID MULTIPLE FILE:", fieldId);
        console.log("ARCHIVOS INTERCEPTADOS:", archivosClonados);
        console.log("VARIABLE ASOCIADA:", idVariable);

        if (idVariable) {
          const nombres = archivosClonados.map(a => a.name).join(" | ");

          $("#" + idVariable).setValue(nombres);

          console.log("NOMBRES ASIGNADOS:", nombres);
          console.log("VALOR DEL CAMPO:", $("#" + idVariable).getValue());

          window.mostrarNombresMultipleFile?.(fieldId);
        }
        // =========================
        // INPUT REAL
        // =========================

        const input = multifile.find('input[type="file"]')[0];

        if (!input) {
          return;
        }

        console.log("Input real encontrado:", input);
        // =========================
        // DATATRANSFER
        // =========================

        const dt =
          new DataTransfer();

        for (
          let i = 0;
          i < archivos.length;
          i++
        ) {

          dt.items.add(
            archivos[i]
          );

        }

        input.files =
          dt.files;

        // =========================
        // TODOS LOS EVENTOS
        // =========================

        $(input).trigger("input");
        $(input).trigger("change");

        input.dispatchEvent(new Event("input", {
          bubbles: true
        }));

        input.dispatchEvent(new Event("change", {
          bubbles: true
        }));

      }
    );

  });

});
//traduccion error con inputs con numero de caracteres
const observer = new MutationObserver(function () {

  $(".pmdynaform-message-error span").each(function () {

    let texto = $(this).text();

    let match = texto.match(/The maximum length are\s+(\d+)\s+characters/i);

    if (match) {
      $(this).text(
        "La longitud máxima es de " + match[1] + " caracteres"
      );
    }

  });

});

observer.observe(document.body, {
  childList: true,
  subtree: true
});

//BLOQUEAR INFOMRE ROBO TOTAL
function initTextAreaNegativabloquear() {
  //console.log("Inicializando área de texto con bloqueo para informe de robo total");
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

//ACTIVAR INFORME ROBO TOTAL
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
          insertarImagenComprimidaEnSummernote(files[i], element);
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
              insertarImagenComprimidaEnSummernote(file, element);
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
  }, 300);
}

function insertarImagenComprimidaEnSummernote(file, element) {
  if (!file || !file.type.match(/^image\//)) return;

  const reader = new FileReader();

  reader.onload = function (e) {
    const img = new Image();

    img.onload = function () {
      const maxWidth = 700;
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      const base64Comprimido = canvas.toDataURL("image/jpeg", 0.4);

      const pesoBase64 = Math.round((base64Comprimido.length * 3) / 4);
      if (pesoBase64 > 250 * 1024) {
        showAlert({
          type: "error",
          message: "La imagen comprimida sigue siendo muy pesada."
        });
        return;
      }

      const htmlAnterior = element.summernote("code");

      element.summernote("insertImage", base64Comprimido, function ($image) {
        $image.css({
          width: "35%",
          display: "block",
          margin: "10px auto"
        });
      });

      const htmlFinal = element.summernote("code");

      if (htmlFinal.length > 300000) {
        element.summernote("code", htmlAnterior);
        showAlert({
          type: "error",
          message: "El contenido del informe es demasiado grande para guardar el caso."
        });
        return;
      }

      $("#frm_informe_robo").setValue(htmlFinal);
    };

    img.src = e.target.result;
  };

  reader.readAsDataURL(file);
}

async function generarPdfPrueba() {
  const element = $("#frm_informe_robo").find("textarea.pmdynaform-control-textarea");
  let html = element.summernote("code");

  if (!html || html.trim() === "") {
    showAlert({
      type: "error",
      message: "No existe contenido para generar el PDF."
    });
    return false;
  }

  $("#frm_informe_robo").setValue(html);
  //await saveForm();
  showLoader(true);

  try {
    let res = await getAsyncDatos({
      method: "POST",
      body: {
        templateName: "Informe_robo_total.html",
        case_id: taskData?.process_request_id || "",
        html: html,
        opcion: "generarDocumentoSalidaTcpdf"
      }
    });

    showLoader(false);

    if (res && res.url) {
      //window.open(res.url, "_blank");
      return true;
    }

    showAlert({
      type: "error",
      message: res?.error || "No se pudo generar el documento con TCPDF."
    });
    return false;
  } catch (error) {
    showLoader(false);
    showAlert({
      type: "error",
      message: error?.message || "Error al generar el documento"
    });
    return false;
  }
}
function limpiarHtmlSalida(html) {
  if (!html) return "";

  return html
    .replace(/&nbsp;/gi, " ")
    .replace(/\u00A0/g, " ");
}

//alerta para documentos pendientes de aprobación
setTimeout(() => {
  if (!isAllDocumentsAccepted()) {
    //console.log("Hay documentos pendientes de aceptación.");
    /* $("[data-tab='documentos']").trigger("click");
     desplegarAcordeon(["subDocsSubidos", "subDocumentosNecesarios"]);
 */
    showAlert({
      type: "warning",
      message: "Existen documentos pendientes de aceptación. Por favor, revise la sección de documentos relacionados y acepte o rechace los documentos pendientes.",
    });
  }
}, 5000);




// ---------- Helpers internos ----------

/** Obtiene la "clave" de columna desde name="field-[grid][N][col]" */
function getColumnKey(cell) {
  const field = cell.querySelector('[name^="field-"]');
  if (!field) return null;
  const m = field.getAttribute('name').match(/\]\[([^\]]+)\]$/);
  return m ? m[1].toLowerCase() : null;
}

/** Busca la celda de una fila que corresponde a la columna dada */
function findCellByColumn(row, col) {
  const cells = row.querySelectorAll('.grid-cell-responsive');
  for (const c of cells) if (getColumnKey(c) === col) return c;
  return null;
}

/** Texto "visible" de una celda (usa el span del label, no los hidden) */
function getCellText(cell) {
  if (!cell) return '';
  const span = cell.querySelector('.label-text, .label-textarea');
  return span ? (span.textContent || '').trim() : '';
}

/** Renumera el # de fila solo para las filas visibles */
function renumberVisible(grid) {
  let i = 0;
  grid.querySelectorAll('.pmdynaform-grid-row:not(.pmdynaform-grid-header)').forEach(row => {
    if (row.style.display === 'none') return;
    i++;
    const span = row.querySelector('.index-row .rowIndex span');
    if (span) span.textContent = i;
  });
}

/** Aplica los filtros de búsqueda de todos los inputs del header */
function applyFilters(grid) {
  const header = grid.querySelector('.pmdynaform-grid-header');
  if (!header) return;

  const filters = {};
  header.querySelectorAll('input[data-col]').forEach(inp => {
    const v = inp.value.trim().toLowerCase();
    if (v) filters[inp.dataset.col] = v;
  });

  grid.querySelectorAll('.pmdynaform-grid-row:not(.pmdynaform-grid-header)').forEach(row => {
    let show = true;
    for (const col in filters) {
      const text = getCellText(findCellByColumn(row, col)).toLowerCase();
      if (!text.includes(filters[col])) { show = false; break; }
    }
    row.style.display = show ? '' : 'none';
  });

  renumberVisible(grid);
}

/** Aplica el orden activo (botón con data-state asc/desc) */
function applySort(grid) {
  const header = grid.querySelector('.pmdynaform-grid-header');
  if (!header) return;

  const btn = header.querySelector(
    'button[data-col][data-state="asc"], button[data-col][data-state="desc"]'
  );
  if (!btn) { renumberVisible(grid); return; }

  const col = btn.dataset.col;
  const dir = btn.dataset.state;

  const rows = Array.from(grid.querySelectorAll('.pmdynaform-grid-row:not(.pmdynaform-grid-header)'));
  if (!rows.length) return;

  const parent = rows[0].parentNode;
  parent.insertBefore(header, parent.firstChild); // header siempre primero

  const decorated = rows.map((row, i) => {
    const text = getCellText(findCellByColumn(row, col));
    return { row, i, text, isEmpty: text === '' };
  });

  decorated.sort((a, b) => {
    if (a.isEmpty !== b.isEmpty) return a.isEmpty ? 1 : -1; // vacíos al final
    let cmp = a.text < b.text ? -1 : a.text > b.text ? 1 : 0;
    if (cmp === 0) cmp = a.i - b.i;                        // orden estable
    return dir === 'asc' ? cmp : -cmp;
  });

  decorated.forEach(({ row }) => parent.appendChild(row));
  renumberVisible(grid);
}

// ---------- API pública ----------

/**
 * Agrega una fila de headers con búsqueda y ordenamiento.
 *
 * @param {string|HTMLElement} gridId   id del contenedor (ej: 'grd_historial_caso-body')
 * @param {string[]}           columns  columnas a habilitar (en el orden de la tabla original)
 * @param {object}   [options]
 * @param {object}   [options.labels]   mapa {col: 'Etiqueta bonita'} para el título visible
 * @param {string}   [options.placeholder='Buscar...']
 */

function enhanceGridHeaders(gridId, columns, options) {
  gridId = gridId + "-body";
  options = options || {};

  const labels = Object.fromEntries(
    Object.entries(options.labels || {}).map(([k, v]) => [
      String(k).trim().toLowerCase(), v
    ])
  );

  const placeholder = options.placeholder || 'Buscar...';

  const controlsWanted = Object.fromEntries(
    Object.entries(options.controls || {}).map(([k, v]) => [
      String(k).trim().toLowerCase(), v
    ])
  );

  const grid = typeof gridId === 'string'
    ? document.getElementById(gridId)
    : gridId;

  if (!grid) {
    console.warn('[enhanceGridHeaders] Grid no encontrado:', gridId);
    return null;
  }

  // Eliminar header anterior
  const old = grid.querySelector('.pmdynaform-grid-header');
  if (old) old.remove();

  // Restaurar filas
  grid.querySelectorAll('.pmdynaform-grid-row:not(.pmdynaform-grid-header)')
    .forEach(r => { r.style.display = ''; });

  const firstRow = grid.querySelector(
    '.pmdynaform-grid-row:not(.pmdynaform-grid-header)'
  );

  if (!firstRow) {
    console.warn('[enhanceGridHeaders] El grid no tiene filas');
    return null;
  }

  const wanted = new Set(
    (columns || []).map(c => String(c).trim().toLowerCase())
  );

  // --- HEADER ---
  const header = document.createElement('div');
  header.className = 'pmdynaform-grid-row pmdynaform-grid-header';

  header.style.cssText = `
    padding: 3px 0;
    background: #eef3f8;
    border-bottom: 2px solid #2368ad;
    font-family: inherit;
    box-sizing: border-box;
`;

  // Celda índice
  const idxCell = document.createElement('div');
  idxCell.className = 'index-row';
  idxCell.style.cssText = `
        display: inline-block;
        width: 3%;
        vertical-align: top;
        box-sizing: border-box;
    `;

  header.appendChild(idxCell);

  // Construir columnas
  firstRow.querySelectorAll('.grid-cell-responsive').forEach(dataCell => {

    const key = getColumnKey(dataCell);
    const width = dataCell.style.width || '10%';

    const cell = document.createElement('div');

    cell.className = 'grid-cell-responsive';

    cell.style.cssText = `
            display: inline-block;
            width: ${width};
            vertical-align: top;
            padding: 0 4px;
            box-sizing: border-box;
        `;

    if (key && wanted.has(key)) {

      const ctrWanted = controlsWanted[key] || 'both';

      // Contenedor de controles
      const controls = document.createElement('div');

      controls.style.cssText = `
          display: flex;
          gap: 4px;
          align-items: center;
          padding: 5px 3px;
          background: #eef3f8;
          border-radius: 4px;
          min-height: 36px;
          box-sizing: border-box;
      `;

      let input = null;
      let sortBtn = null;

      // INPUT
      if (ctrWanted === 'input' || ctrWanted === 'both') {

        input = document.createElement('input');

        input.type = 'text';
        input.placeholder = placeholder;
        input.dataset.col = key;

        input.style.cssText = `
                    flex: 1;
                    min-width: 0;
                    width: 100%;
                    height: 27px;
                    padding: 4px 8px;
                    font-size: 11px;
                    color: #334155;
                    background: #ffffff;
                    border: 1px solid #cbd5e1;
                    border-radius: 4px;
                    outline: none;
                    box-sizing: border-box;
                    transition: border-color .2s, box-shadow .2s;
                `;

        input.addEventListener('focus', () => {
          input.style.borderColor = '#2673bd';
          input.style.boxShadow = '0 0 0 2px rgba(35,104,173,.12)';
        });

        input.addEventListener('blur', () => {
          input.style.borderColor = '#cbd5e1';
          input.style.boxShadow = 'none';
        });

        input.addEventListener('input', () => applyFilters(grid));

        controls.appendChild(input);
      }

      // BOTÓN ORDENAMIENTO
      if (ctrWanted === 'button' || ctrWanted === 'both') {

        sortBtn = document.createElement('button');

        sortBtn.type = 'button';
        sortBtn.dataset.col = key;
        sortBtn.dataset.state = 'none';

        sortBtn.textContent = '⇅';
        sortBtn.title = 'Ordenar por ' + (labels[key] || key);
        sortBtn.setAttribute('aria-label', sortBtn.title);

        sortBtn.style.cssText = `
                    flex-shrink: 0;
                    width: 29px;
                    height: 27px;
                    padding: 0;
                    font-size: 15px;
                    font-weight: 600;
                    color: #ffffff;
                    background: #2368ad;
                    border: 1px solid #2368ad;
                    border-radius: 4px;
                    cursor: pointer;
                    line-height: 1;
                    transition: background .2s, box-shadow .2s;
                `;

        // Hover
        sortBtn.addEventListener('mouseenter', () => {
          if (sortBtn.dataset.state === 'none') {
            sortBtn.style.background = '#174f88';
          }
        });

        sortBtn.addEventListener('mouseleave', () => {
          if (sortBtn.dataset.state === 'none') {
            sortBtn.style.background = '#2368ad';
          }
        });

        sortBtn.addEventListener('click', () => {

          const next = sortBtn.dataset.state === 'none' ? 'asc'
            : sortBtn.dataset.state === 'asc' ? 'desc'
              : 'none';

          // Restablecer los demás botones
          header.querySelectorAll('button[data-col]').forEach(b => {

            b.dataset.state = 'none';
            b.textContent = '⇅';

            b.style.background = '#2368ad';
            b.style.borderColor = '#2368ad';
            b.style.boxShadow = 'none';
          });

          // Activar botón seleccionado
          sortBtn.dataset.state = next;

          sortBtn.textContent = next === 'asc' ? '▲'
            : next === 'desc' ? '▼' : '⇅';

          if (next !== 'none') {
            sortBtn.style.background = '#123e6b';
            sortBtn.style.borderColor = '#123e6b';
            sortBtn.style.boxShadow = '0 0 0 2px rgba(35,104,173,.15)';
          }

          applySort(grid);
          applyFilters(grid);
        });

        controls.appendChild(sortBtn);
      }

      cell.appendChild(controls);
    }

    header.appendChild(cell);
  });

  // Insertar header
  grid.insertBefore(header, grid.firstChild);

  return header;
}


/** Restaura el grid: elimina header, quita filtros y renumera 1..N */
function resetGridHeaders(gridId) {
  gridId = gridId + "-body";
  const grid = typeof gridId === 'string' ? document.getElementById(gridId) : gridId;
  if (!grid) return;

  const header = grid.querySelector('.pmdynaform-grid-header');
  if (header) header.remove();

  let i = 0;
  grid.querySelectorAll('.pmdynaform-grid-row:not(.pmdynaform-grid-header)').forEach(row => {
    row.style.display = '';
    i++;
    const span = row.querySelector('.index-row .rowIndex span');
    if (span) span.textContent = i;
  });
}

function llenarDatosPT() {
  $("#frm_avaluo_comercial_robo").setValue(caseData?.frm_pt_valorComercial || "0.00");
  $("#frm_valor_pactado_robo").setValue(caseData?.frm_pt_valorIndemPactado || "0.00");
  $("#frm_venta_salvamento_robo").setValue(caseData?.tri_valorAproxVSSinIVA || "0.00");
  $ocultarCamp = [
    "#frm_informe_robo",
    "#lbldeducible",
    "#frm_valor_asegurado_rt",
    "#frm_chkCoberturas_valorDeducible_robo",
    "#lblresultadort",
    "#frm_deducible_valor_asegurado",
    "#frm_valor_neto_indemnizacion_va",
    "#frm_deducible_valor_pactado",
    "#frm_valor_neto_indemnizacion_vp",
    "#frm_pago_asegurado",
  ];
  toggleVisibility($ocultarCamp, false);
}