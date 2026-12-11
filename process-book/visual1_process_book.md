# Visual 1 Process Book — Cell Movement by Cell Line

## The question

For Visual 1, I wanted to answer two questions. Which cell lines typically move farther from one step to the next? Within the same cell line, are there tracks that move differently from the rest? This is the first view on our dashboard because it gives the user a place to start before choosing a video sequence or an individual cell.

## From a bar chart to a box plot

My first design used a horizontal bar for each cell line. It was easy to compare four bars, but each bar reduced a whole group to one average. If a few cells moved much farther than the others, I couldn’t tell that from the bar alone. I kept the four rows and the shared horizontal scale, then changed each bar to a box plot so users could compare both typical movement and the spread within each group.

## The movement box plot

I used the ground-truth tracks from Dataset 1. Within each video sequence, I grouped observations by track ID and averaged the valid displacement values for each track. I left out rows with a missing track ID or a blank or nonnumeric displacement. That gives each track one value in the comparison, even when one cell was recorded for more frames than another.

Each row shows one cell line. Farther right means the cell moved more pixels per step on average. The line inside the box is the median, and the box covers the middle half of the track averages. The whiskers extend to the most extreme tracks within 1.5 box widths of either edge. Tracks beyond that range appear as individual dots.

## Linking the views

Selecting a cell line highlights its row and updates the sequences shown in Visual 2. My favorite part is what happens when I click an outlier. For example, if a dot on the U87 row catches my attention, I can hover over it to see the sequence, track ID, and average displacement. Clicking it selects that sequence and highlights the same track in Visual 3, where I can check how long it was recorded. I can follow up on the exact cell that stood out without having to remember its ID.

## What the chart reveals

| Cell line | Median track-average displacement (pixels per step) |
| --- | ---: |
| HEK293T | 13.43 |
| MCF10A | 20.39 |
| MDA-MB-231 | 11.77 |
| U87 | 27.67 |

In this dataset, the typical U87 track moved more than twice as far per step as the typical MDA-MB-231 track. The dots give that comparison some context. A cell line with a lower median can still contain individual tracks with unusually high movement. Those tracks are good candidates for a closer look in the other views.

[View Visual 1 on the dashboard](https://ywiesel.github.io/track-visualization-dashboard/#visualization1-title) · [Visual 1 implementation](../js/visualizations/visualization1.js)
