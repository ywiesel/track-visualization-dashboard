(() => {
  const container = d3.select("#visualization1");
  const style = document.createElement("style");
  style.textContent = `.movement-outlier.is-selected,.duration-dot.is-selected { fill:#b42318; fill-opacity:1; stroke:#fff; stroke-width:2; r:5px; }`;
  document.head.appendChild(style);
  let summaries = [];
  let selectedOutlier = null;

  function selectLine(cellTrack) {
    selectedOutlier = null;
    window.selectDashboardCellTrack?.(cellTrack);
    highlightSelection();
  }

  function render() {
    if (!summaries.length) return;
    container.text("");
    const width = Math.max(320, container.node().clientWidth);
    const height = 310;
    const margin = {top: 14, right: 18, bottom: 58, left: 105};
    const bottom = height - margin.bottom;
    const x = d3.scaleLinear()
      .domain([0, d3.max(summaries, group => d3.max(group.tracks, d => d.mean)) || 1])
      .nice().range([margin.left, width - margin.right]);
    const y = d3.scaleBand().domain(summaries.map(d => d.cellTrack))
      .range([margin.top, bottom]).padding(0.25);
    const svg = container.append("svg").attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "group").attr("aria-label", "Distribution of mean displacement per track by cell line. Select a cell line to filter the dashboard.");

    svg.append("g").attr("class", "grid").attr("transform", `translate(0,${bottom})`)
      .call(d3.axisBottom(x).ticks(5).tickSize(-(bottom - margin.top)).tickFormat(""))
      .call(g => g.select(".domain").remove());
    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${bottom})`)
      .call(d3.axisBottom(x).ticks(5));
    svg.append("text").attr("class", "movement-axis-label")
      .attr("x", (margin.left + width - margin.right) / 2).attr("y", height - 12)
      .attr("text-anchor", "middle").text("Mean displacement per track (pixels per step)");

    const rows = svg.selectAll(".movement-row").data(summaries).join("g")
      .attr("class", "movement-row").attr("role", "button").attr("tabindex", 0)
      .attr("aria-label", d => `${d.cellTrack}, ${d.tracks.length} tracks, median ${d.median.toFixed(1)} pixels. Select cell line.`)
      .on("click", (_event, d) => selectLine(d.cellTrack))
      .on("keydown", (event, d) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectLine(d.cellTrack);
        }
      });
    rows.append("rect").attr("class", "movement-active-band")
      .attr("x", 0).attr("y", d => y(d.cellTrack)).attr("width", width)
      .attr("height", y.bandwidth()).attr("rx", 5);
    rows.append("text").attr("class", "movement-label").attr("x", margin.left - 8)
      .attr("y", d => y(d.cellTrack) + y.bandwidth() / 2).attr("text-anchor", "end")
      .attr("dominant-baseline", "middle").text(d => d.cellTrack);
    rows.append("line").attr("class", "movement-whisker")
      .attr("x1", d => x(d.low)).attr("x2", d => x(d.high))
      .attr("y1", d => y(d.cellTrack) + y.bandwidth() / 2).attr("y2", d => y(d.cellTrack) + y.bandwidth() / 2);
    for (const end of ["low", "high"]) {
      rows.append("line").attr("class", "movement-whisker")
        .attr("x1", d => x(d[end])).attr("x2", d => x(d[end]))
        .attr("y1", d => y(d.cellTrack) + y.bandwidth() * 0.32)
        .attr("y2", d => y(d.cellTrack) + y.bandwidth() * 0.68);
    }
    rows.append("rect").attr("class", "movement-box")
      .attr("x", d => x(d.q1)).attr("width", d => Math.max(1, x(d.q3) - x(d.q1)))
      .attr("y", d => y(d.cellTrack) + y.bandwidth() * 0.2).attr("height", y.bandwidth() * 0.6);
    rows.append("line").attr("class", "movement-median")
      .attr("x1", d => x(d.median)).attr("x2", d => x(d.median))
      .attr("y1", d => y(d.cellTrack) + y.bandwidth() * 0.2)
      .attr("y2", d => y(d.cellTrack) + y.bandwidth() * 0.8);
    rows.each(function(group) {
      d3.select(this).selectAll("circle").data(group.outliers).join("circle")
        .attr("class", "movement-outlier").attr("cx", d => x(d.mean))
        .attr("cy", y(group.cellTrack) + y.bandwidth() / 2).attr("r", 2.5)
        .classed("is-selected", d => selectedOutlier?.cellTrack === group.cellTrack && selectedOutlier?.sequence === d.sequence && selectedOutlier?.id === d.id)
        .on("click", (event, d) => {
          event.stopPropagation();
          selectedOutlier = {cellTrack: group.cellTrack, sequence: d.sequence, id: d.id};
          window.selectDashboardCellTrack?.(group.cellTrack);
          window.selectDashboardSequence?.(d.sequence);
          window.dispatchEvent(new CustomEvent("dashboardtrackselect", {detail: selectedOutlier}));
          highlightSelection();
        })
        .append("title").text(d => `${group.cellTrack} · ${d.sequence} · Track ${d.id}: ${d.mean.toFixed(2)} pixels average displacement`);
    });
    rows.append("title").text(d => `${d.cellTrack}: ${d.tracks.length.toLocaleString()} tracks\nMedian ${d.median.toFixed(2)} · Q1 ${d.q1.toFixed(2)} · Q3 ${d.q3.toFixed(2)} pixels\nSelect to filter the dashboard`);
    container.append("p").attr("class", "chart-note")
      .text("Each box shows the middle 50% of track averages; the line is the median and dots are outliers. Select a cell line to explore its sequences, or click an outlier dot to find that track in Visual 3.");
    highlightSelection();
  }

  function highlightSelection() {
    container.selectAll(".movement-outlier").classed("is-selected", function(d) {
      const group = d3.select(this.parentNode).datum();
      return selectedOutlier?.cellTrack === group.cellTrack && selectedOutlier?.sequence === d.sequence && selectedOutlier?.id === d.id;
    });
    container.selectAll(".movement-row")
      .classed("is-active", d => d.cellTrack === window.dashboardSelection?.cellTrack)
      .attr("aria-pressed", d => String(d.cellTrack === window.dashboardSelection?.cellTrack));
  }

  async function initialize() {
    container.text("Loading cell movement…");
    try {
      const manifest = await d3.json("data/datasets.json");
      const allTracks = await Promise.all(manifest.map(async dataset => {
        const rows = await d3.csv(dataset.path);
        const tracks = new Map();
        for (const row of rows) {
          const id = row.track_id?.trim();
          const value = row.DISPLACEMENT?.trim();
          if (!id || !value || !Number.isFinite(Number(value))) continue;
          const track = tracks.get(id) ?? {id, sequence: dataset.sequence, sum: 0, count: 0};
          track.sum += Number(value);
          track.count++;
          tracks.set(id, track);
        }
        return {cellTrack: dataset.cellTrack, tracks: Array.from(tracks.values(), d => ({...d, mean: d.sum / d.count}))};
      }));
      const groups = d3.group(allTracks, d => d.cellTrack);
      summaries = Array.from(groups, ([cellTrack, datasets]) => {
        const tracks = datasets.flatMap(d => d.tracks).sort((a, b) => a.mean - b.mean);
        if (!tracks.length) return null;
        const values = tracks.map(d => d.mean);
        const q1 = d3.quantileSorted(values, 0.25);
        const median = d3.quantileSorted(values, 0.5);
        const q3 = d3.quantileSorted(values, 0.75);
        const iqr = q3 - q1;
        const within = tracks.filter(d => d.mean >= q1 - 1.5 * iqr && d.mean <= q3 + 1.5 * iqr);
        return {cellTrack, tracks, q1, median, q3, low: within[0].mean,
          high: within[within.length - 1].mean,
          outliers: tracks.filter(d => d.mean < within[0].mean || d.mean > within[within.length - 1].mean)};
      }).filter(Boolean).sort((a, b) => d3.ascending(a.cellTrack, b.cellTrack));
      if (!summaries.length) return container.text("No valid displacement values were found.");
      render();
    } catch (error) {
      container.text(`Could not load cell movement data: ${error.message}`);
    }
  }
  window.addEventListener("dashboardselectionchange", highlightSelection);
  window.addEventListener("resize", render);
  initialize();
})();
