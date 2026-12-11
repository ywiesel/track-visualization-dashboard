# Visualization 1 — AI prompt history

**Team member:** Matthew Moran  
**Visualization:** Cell Movement by Cell Line  
**AI tool:** ChatGPT  
**Model:** Not recorded

## How the output was used

These sample exchanges cover three parts of my [Visualization 1 code](../js/visualizations/visualization1.js): getting one average per track, deciding which tracks show up as dots, and connecting a dot to the same track in Visual 3.

## Getting one average per track

**Prompt**

> My CSV has a bunch of rows for the same cell because it was tracked over multiple frames. How can I get one average displacement per track for my box plot? Some of the displacement values are blank too.

**ChatGPT response**

Group the rows by track ID within each sequence. Keep a running total of the displacement and a count of valid values for each track, then divide the total by the count. Check for blanks before converting to a number because JavaScript converts an empty string to zero. A recorded zero is valid and should count. This way a cell tracked for 100 frames contributes one average to the box plot, just like a cell tracked for 10 frames.

## Showing outliers on the box plot

**Prompt**

> I have the track averages grouped by cell line now. How do I figure out where the whiskers should end and which tracks get their own dot?

**ChatGPT response**

Sort the track averages for each cell line. Use the 25th and 75th percentiles for the edges of the box and the median for the line inside it. The distance between the two edges is the interquartile range. Look 1.5 times that distance past each edge, then end each whisker at the furthest actual track average inside the cutoff. Draw a dot for each track outside those cutoffs.

## Linking an outlier to Visual 3

**Prompt**

> Clicking a row already selects the cell line. How can I make clicking one of the dots highlight that exact track in Visual 3 without the row click taking over?

**ChatGPT response**

Give the dot its own click handler and call `event.stopPropagation()` so the click stops at the dot. In your code, the row handler clears the selected outlier, so letting both handlers run would undo part of the selection. Select the cell line and sequence first, then send the `dashboardtrackselect` event with the cell line, sequence, and track ID. That gives Visual 3 the information it needs to highlight the matching track.
