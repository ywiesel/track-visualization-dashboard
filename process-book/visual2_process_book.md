# Visual 2 Process Book — Cell Movement Across Sequences

## The question

Use Case 1 asks biologists to explore ground-truth cell tracks and investigate unusual behavior. For Visual 2, I focused on how cell movement changes across video sequences and over time. This view helps users compare sequences within a selected cell line and identify periods where average movement is higher or lower.

## From individual tracks to a heat map

My first Tableau prototype used box plots and dots to show the distribution of average displacement for individual tracks in each sequence. This made it possible to see the spread of movement and individual outliers, but the large number of tracks caused many dots to overlap. With multiple sequences displayed, the view became crowded and made comparisons difficult.

<img width="959" height="545" alt="Screenshot 2026-11-05 191054" src="https://github.com/user-attachments/assets/67116a87-a834-4546-89bc-deb71421a94a" />

*Figure 1. The initial box plot showed individual tracks, but overlapping dots made the distributions difficult to compare.*

I also tried a view that showed one average displacement value for each sequence. This reduced clutter, but a single value for an entire video did not show how movement changed during the sequence. I wanted users to be able to compare movement at different points in time as well as across videos.

<img width="959" height="550" alt="Screenshot 2026-11-05 184956" src="https://github.com/user-attachments/assets/562bb6bf-34fd-49c6-8910-689631328b0f" />

*Figure 2. The sequence-level averages made comparisons simpler, but they summarized each video as a single value.*

## The movement heat map

I revised the design into a heat map. Each row represents a video sequence within the selected cell line, and each column represents a group of frames. Color shows the average displacement of the valid observations in that sequence and frame group. Darker blue indicates higher average displacement, while lighter blue indicates lower average displacement. A separate pale color identifies groups with no observations.

The view uses the repository’s ground-truth dataset, which contains 229,890 observation rows across 25 sequences and four cell lines. The dashboard displays all available sequences for the selected cell line. Within each sequence and frame group, I calculate the average of the available displacement values. Rows with missing or invalid displacement values are excluded from that average.

I first built the heat map in Tableau using 50-frame groups and frame range filters. I then implemented it in D3.js so that it could be included in the shared dashboard and respond to selections in the other views.

<img width="450" height="301" alt="Screenshot 2026-11-10 184601" src="https://github.com/user-attachments/assets/ffb1a1f8-7c1b-4b6f-929b-6ab35cb00796" />

*Figure 3. The Tableau prototype used color to show average displacement across sequences and 50-frame groups.*

<img width="407" height="314" alt="Screenshot 2026-12-01 145633" src="https://github.com/user-attachments/assets/13d6566a-f929-465c-9d53-c0acb2010b62" />

*Figure 4. The initial D3 heat map used 50-frame groups and sliders to filter the displayed frame range.*

## Feedback and interactions

After the presentation, I revised the frame controls based on feedback. Instead of filtering the displayed frame range, the slider changes the level of aggregation between 5, 10, and 15 frames per group. Smaller groups show more detail over time, while larger groups summarize more observations in each cell.

I also added a color legend and a descriptive title. Hovering over a heat map cell immediately shows its sequence, frame range, and average displacement in a details box. When the pointer leaves the cell, the box returns to its instruction.

The heat map works with the other dashboard views. Selecting a cell line in Visual 1 updates the sequences shown in Visual 2. Selecting a sequence in the heat map highlights it and updates the selection used by Visual 3. The dropdown selection bar was removed after feedback, so users make these selections through the visualizations.

<img width="404" height="328" alt="image" src="https://github.com/user-attachments/assets/521714b3-3091-42eb-9351-444a777a66a1" />

*Figure 5. The D3 heat map compares movement across sequences and allows the user to change the number of frames in each group.*

## What the chart reveals

The heat map helps users find sequences and time periods with relatively higher or lower average displacement. Users can compare the colors across a row to look for changes over time, or compare rows within the same frame group to look for differences between sequences. The hover details provide the exact average for a group.

The color scale is calculated for the currently selected cell line and frame grouping, so the legend should be checked when comparing views after changing either selection. The heat map summarizes observations within each group; it does not show the path of an individual cell.

[Visual 2 implementation](../js/visualizations/visualization2.js)
