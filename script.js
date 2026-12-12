// Loss development triangle with a chain-ladder projection.
// All figures are made up for illustration (cumulative paid claims, $ thousands).

(function () {
  var ages = [12, 24, 36, 48, 60];
  var years = [2021, 2022, 2023, 2024, 2025];
  var observed = [
    [1120, 1980, 2420, 2640, 2720],
    [1200, 2160, 2640, 2880],
    [1310, 2300, 2820],
    [1380, 2480],
    [1500]
  ];

  var table = document.getElementById("triangle");
  var button = document.getElementById("project-btn");
  var note = document.getElementById("triangle-note");
  if (!table || !button || !note) return;

  var NOTE_BEFORE = "The hatched cells are claims not yet reported. Actuaries fill them in with a projection.";
  var NOTE_AFTER = "Each projected cell is the value to its left times the average growth between those two ages, using only the years where both are known. This is the chain-ladder method. The figures are made up.";

  // Age-to-age factors: for each step, total of the later column over total of the earlier column,
  // using only the accident years that have both values.
  var factors = [];
  for (var j = 0; j < ages.length - 1; j++) {
    var later = 0;
    var earlier = 0;
    for (var i = 0; i < observed.length; i++) {
      if (observed[i].length > j + 1) {
        later += observed[i][j + 1];
        earlier += observed[i][j];
      }
    }
    factors.push(later / earlier);
  }

  // Fill each row to the full width by growing the last known value.
  var projected = observed.map(function (row) {
    var full = row.slice();
    for (var k = row.length; k < ages.length; k++) {
      full[k] = full[k - 1] * factors[k - 1];
    }
    return full;
  });

  function money(n) {
    return Math.round(n).toLocaleString("en-US");
  }

  function build() {
    var html = "<thead><tr><th scope=\"col\">Year</th>";
    ages.forEach(function (age) {
      html += "<th scope=\"col\"><span aria-hidden=\"true\">" + age + " mo</span>" +
        "<span class=\"sr-only\">" + age + " months</span></th>";
    });
    html += "</tr></thead><tbody>";

    years.forEach(function (year, i) {
      html += "<tr><th scope=\"row\">" + year + "</th>";
      projected[i].forEach(function (value, j) {
        if (j < observed[i].length) {
          html += "<td>" + money(value) + "</td>";
        } else {
          var delay = ((i + j) * 0.06).toFixed(2);
          html += "<td class=\"cell-unseen\" style=\"--delay:" + delay + "s\">" +
            "<span class=\"val\" aria-hidden=\"true\">" + money(value) + "</span>" +
            "<span class=\"sr-only\">Not yet reported</span></td>";
        }
      });
      html += "</tr>";
    });
    html += "</tbody>";

    html += "<tfoot hidden><tr><th scope=\"row\">Growth factor</th><td></td>";
    factors.forEach(function (f) {
      html += "<td>" + f.toFixed(3) + "</td>";
    });
    html += "</tr></tfoot>";

    table.insertAdjacentHTML("beforeend", html);
  }

  function setProjected(on) {
    table.classList.toggle("is-projected", on);
    table.querySelector("tfoot").hidden = !on;

    var cells = table.querySelectorAll(".cell-unseen");
    for (var c = 0; c < cells.length; c++) {
      var val = cells[c].querySelector(".val");
      var label = cells[c].querySelector(".sr-only");
      val.setAttribute("aria-hidden", on ? "false" : "true");
      label.hidden = on;
    }

    button.textContent = on ? "Clear projections" : "Project the rest";
    note.textContent = on ? NOTE_AFTER : NOTE_BEFORE;
  }

  build();

  var isOn = false;
  button.addEventListener("click", function () {
    isOn = !isOn;
    setProjected(isOn);
  });
})();
