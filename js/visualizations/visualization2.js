(() => {
  const container = d3.select("#visualization2");

  let datasets = [];
  let manifestLoaded = false;
  let latestRequest = 0;
  let currentCellTrack = null;
  let frameGroupSize = 10;
  let loadedSequences = [];

  function showMessage(message) {
    container.text(message);
  }

  function highlightSequence() {
    const selectedSequence = window.dashboardSelection?.sequence;

    container
      .selectAll(".heatmap-sequence-label, .heatmap-sequence-outline")
      .classed(
        "heatmap-sequence-active",
        sequence => sequence === selectedSequence
      );
  }

  function calculateAverages() {
    const averages = [];

    for (const dataset of loadedSequences) {
      const bins = new Map();

      for (const row of dataset.rows) {
        const frameText = row.frame_t?.trim();
        const displacementText = row.DISPLACEMENT?.trim();

        if (!frameText || !displacementText) continue;

        const frame = Number(frameText);
        const displacement = Number(displacementText);

        if (!Number.isFinite(frame) || !Number.isFinite(displacement)) {
          continue;
        }

        const frameRangeStart =
          Math.floor(frame / frameGroupSize) * frameGroupSize;

        const bin = bins.get(frameRangeStart) ?? {sum: 0, count: 0};
        bin.sum += displacement;
        bin.count += 1;
        bins.set(frameRangeStart, bin);
      }

      for (const [frameRangeStart, bin] of bins) {
        averages.push({
          sequence: dataset.sequence,
          frameRangeStart,
          averageDisplacement: bin.sum / bin.count,
          observationCount: bin.count
        });
      }
    }

    return averages;
  }

  function renderHeatMap() {
    container.text("");

    const averages = calculateAverages();

    if (averages.length === 0) {
      showMessage("No displacement values were found for this cell line.");
      return;
    }

    const sequences = loadedSequences.map(dataset => dataset.sequence);

    // Keep empty time ranges visible, including gaps with no observations.
    const firstRange = d3.min(averages, d => d.frameRangeStart);
    const lastRange = d3.max(averages, d => d.frameRangeStart);
    const frameRanges = d3.range(
      firstRange,
      lastRange + frameGroupSize,
      frameGroupSize
    );

    const controls = container.append("div")
      .attr("class", "heatmap-controls");

    const label = controls.append("label")
      .attr("for", "frame-group-size")
      .text(`Frames per group: ${frameGroupSize}`);
    
    label.append("input")
      .attr("id", "frame-group-size")
      .attr("type", "range")
      .attr("min", 5)
      .attr("max", 15)
      .attr("step", 5)
      .property("value", frameGroupSize)
      .on("change", function() {
        frameGroupSize = Number(this.value);
        renderHeatMap();
        document.querySelector("#frame-group-size")?.focus({preventScroll: true});
      });

    const width = Math.max(320, container.node().clientWidth);
    const margin = {top: 42, right: 16, bottom: 12, left: 82};
    const rowHeight = 22;
    const height = margin.top + sequences.length * rowHeight + margin.bottom;

    const svg = container.append("svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("height", height)
      .attr("role", "img")
      .attr(
        "aria-label",
        `Average displacement by sequence and ${frameGroupSize}-frame group`
      );

    const x = d3.scaleBand()
      .domain(frameRanges)
      .range([margin.left, width - margin.right])
      .padding(0.04);

    const y = d3.scaleBand()
      .domain(sequences)
      .range([margin.top, margin.top + sequences.length * rowHeight])
      .padding(0.08);

    const colorExtent = d3.extent(averages, d => d.averageDisplacement);

    const colorDomain = colorExtent[0] === colorExtent[1]
      ? [colorExtent[0] - 1, colorExtent[1] + 1]
      : colorExtent;

    const color = d3.scaleSequential(d3.interpolateBlues)
      .domain(colorDomain);

    const values = new Map(
      averages.map(d => [`${d.sequence}|${d.frameRangeStart}`, d])
    );

    // Show fewer axis labels when there are many frame groups.
    const labelInterval = Math.max(1, Math.ceil(frameRanges.length / 8));
    const axisLabels = frameRanges.filter(
      (_range, index) => index % labelInterval === 0
    );

    svg.append("g")
      .attr("class", "axis")
      .attr("transform", `translate(0,${margin.top})`)
      .call(d3.axisTop(x).tickValues(axisLabels));

    svg.append("text")
      .attr("x", (margin.left + width - margin.right) / 2)
      .attr("y", 18)
      .attr("text-anchor", "middle")
      .attr("class", "axis-label")
      .text(`Frame group start (${frameGroupSize}-frame groups)`);

    const yAxis = svg.append("g")
      .attr("class", "axis")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y));

    yAxis.selectAll(".tick text")
      .classed("heatmap-sequence-label", true)
      .style("cursor", "pointer")
      .on("click", (_event, sequence) =>
        window.selectDashboardSequence(sequence)
      );

    const details = container.append("div")
      .attr("class", "heatmap-details")
      .attr("role", "status")
      .text("Hover over a square to see its details.");
    
    for (const sequence of sequences) {
      for (const frameRangeStart of frameRanges) {
        const value = values.get(`${sequence}|${frameRangeStart}`);
        const frameRangeEnd = frameRangeStart + frameGroupSize - 1;

        svg.append("rect")
          .attr("x", x(frameRangeStart))
          .attr("y", y(sequence))
          .attr("width", x.bandwidth())
          .attr("height", y.bandwidth())
          .attr(
            "fill",
            value ? color(value.averageDisplacement) : "#f1f4f7"
          )
          .style("cursor", "pointer")
            .on("click", () => window.selectDashboardSequence(sequence))
            .on("mouseenter", () => {
              details.text(value
                ? `${sequence} · Frames ${frameRangeStart}–${frameRangeEnd} · ` +
                  `Average displacement: ${value.averageDisplacement.toFixed(2)}`
                : `${sequence} · Frames ${frameRangeStart}–${frameRangeEnd} · ` +
                      "No observations"
              );
            })
            .on("mouseleave", () => {
              details.text("Hover over a square to see its details.");
            });
      }
    }

    svg.selectAll(".heatmap-sequence-outline")
      .data(sequences)
      .join("rect")
      .attr("class", "heatmap-sequence-outline")
      .attr("x", margin.left - 1)
      .attr("y", sequence => y(sequence) - 1)
      .attr("width", width - margin.left - margin.right + 2)
      .attr("height", y.bandwidth() + 2);

    highlightSequence();

    const legend = container.append("div")
      .attr("class", "heatmap-legend");

    legend.append("span")
      .text("Average displacement");

    const legendScale = legend.append("div")
      .attr("class", "heatmap-legend-scale");

    legendScale.append("span")
      .text(colorExtent[0].toFixed(1));

    legendScale.append("div")
      .attr("class", "heatmap-legend-gradient")
      .style(
        "background",
        `linear-gradient(to right, ${color(colorDomain[0])}, ` +
        `${color(colorDomain[1])})`
      );

    legendScale.append("span")
      .text(colorExtent[1].toFixed(1));

    const missing = legend.append("div")
      .attr("class", "heatmap-legend-missing");

    missing.append("span")
      .attr("class", "heatmap-missing-swatch");

    missing.append("span")
      .text("No observations");
  }

  async function loadCellTrack(cellTrack) {
    const requestId = ++latestRequest;
    currentCellTrack = cellTrack;

    showMessage(`Loading ${cellTrack} sequences…`);

    const selectedDatasets = datasets.filter(
      dataset => dataset.cellTrack === cellTrack
    );

    if (selectedDatasets.length === 0) {
      showMessage(`No sequences found for ${cellTrack}.`);
      return;
    }

    try {
      const sequences = await Promise.all(
        selectedDatasets.map(async dataset => ({
          sequence: dataset.sequence,
          rows: await d3.csv(dataset.path)
        }))
      );

      if (requestId !== latestRequest) return;

      loadedSequences = sequences;
      renderHeatMap();
    } catch (error) {
      if (requestId !== latestRequest) return;

      currentCellTrack = null;
      showMessage(`Could not load the CSV data: ${error.message}`);
    }
  }

  window.addEventListener("dashboardselectionchange", event => {
    if (!manifestLoaded) return;

    if (event.detail.cellTrack === currentCellTrack) {
      highlightSequence();
    } else {
      loadCellTrack(event.detail.cellTrack);
    }
  });

  async function initialize() {
    try {
      const response = await fetch("data/datasets.json");

      if (!response.ok) {
        throw new Error(`Dataset list request failed (${response.status}).`);
      }

      datasets = await response.json();
      manifestLoaded = true;

      const cellTrack = window.dashboardSelection?.cellTrack;

      if (cellTrack) {
        loadCellTrack(cellTrack);
      }
    } catch (error) {
      showMessage(`Could not load the dataset list: ${error.message}`);
    }
  }

  initialize();
})();
