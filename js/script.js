(() => {
  const dashboardError = document.querySelector("#dashboard-error");
  let datasets = [];

  function publishSelection(dataset) {
    const selection = {...dataset};
    window.dashboardSelection = selection;
    window.dispatchEvent(
      new CustomEvent("dashboardselectionchange", {detail: selection})
    );
  }

  function selectCellTrack(cellTrack, preferredSequence) {
    const available = datasets
      .filter(dataset => dataset.cellTrack === cellTrack)
      .sort((a, b) =>
        a.sequence.localeCompare(b.sequence, undefined, {numeric: true})
      );

    const selected = available.find(
      dataset => dataset.sequence === preferredSequence
    ) ?? available[0];

    if (selected) publishSelection(selected);
  }

  function selectSequence(sequence) {
    const current = window.dashboardSelection;

    const dataset = datasets.find(entry =>
      entry.cellTrack === current?.cellTrack &&
      entry.sequence === sequence
    );

    if (dataset && dataset.sequence !== current.sequence) {
      publishSelection(dataset);
    }
  }

  window.selectDashboardSequence = selectSequence;

  window.selectDashboardCellTrack = cellTrack => {
    selectCellTrack(cellTrack, window.dashboardSelection?.sequence);
  };

  function showLoadError(...message) {
    dashboardError.replaceChildren(...message);
    dashboardError.hidden = false;
  }

  async function initializeDashboard() {
    if (window.location.protocol === "file:") {
      const localDashboard = document.createElement("a");
      localDashboard.href = "http://localhost:8000/";
      localDashboard.textContent = "localhost:8000";

      showLoadError(
        "Open the dashboard at ", localDashboard,
        " to load cell tracks and sequences. If the server is stopped, run python3 -m http.server 8000 from the project folder."
      );
      return;
    }

    try {
      const response = await fetch("data/datasets.json");

      if (!response.ok) {
        throw new Error(`Dataset manifest request failed (${response.status}).`);
      }

      datasets = await response.json();

      if (!Array.isArray(datasets) || datasets.length === 0) {
        throw new Error("The dataset manifest is empty or invalid.");
      }

      const initialDataset = datasets[0];
      selectCellTrack(initialDataset.cellTrack, initialDataset.sequence);
    } catch (error) {
      showLoadError(
        `Could not load the cell tracks and sequences. Refresh the page to try again. ${error.message}`
      );
    }
  }

  initializeDashboard();
})();
