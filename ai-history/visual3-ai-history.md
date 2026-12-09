# Visualization 3 — AI prompt history

**Visualization:** Track Duration by Sequence  
**AI tool:** ChatGPT (Codex)  
**Model:** GPT-6 (exact variant unavailable)

## How the output was used

I asked ChatGPT for help drafting the Visual 3 narration and the closing for the project screencast. ChatGPT drew on the final-delivery brief and the [Visual 3 process book](../process-book/visual3_process_book.md) for the chart description and the MCF10A example. I asked for a fluent read-aloud script, then requested a revision that put the main takeaway first and explained what the visualization revealed. The last response is the revised narration draft.

The brainstorming entry records a retrospective AI review of the chart choice. The screencast entries reproduce the exchanges from the narration drafting session.

## Brainstorming the chart type

**Prompt**

> Do a log for brainstoring picking the kind of visual for visual3

**ChatGPT response**

The [Visual 3 process book](../process-book/visual3_process_book.md) describes two early designs for following an individual cell. A trajectory scatterplot shows where the cell moved, with color indicating frame order. Overlapping points make that order harder to follow. A line chart of horizontal position by frame makes the time order easier to read, and its details table gives the selected track’s frame range. Comparing durations across tracks in that design requires selecting tracks individually.

Once the question became “How long were cells tracked in each sequence, and which tracks had unusual durations?”, the chart needed to show many tracks at once. A dot plot would show every track’s duration, though overlapping dots can make concentrations hard to see. A box plot would provide a compact summary, though it offers less detail about where durations cluster. A violin plot with one dot per track shows both the overall distribution and the individual records. The shared vertical scale makes durations comparable across sequences, while the dots let viewers identify unusually short or long tracks and click to inspect their frame ranges.

**How the output was used**

This retrospective review documents the rationale for the implemented violin-and-dot plot. The trajectory and line-chart prototypes come from the process book. The standalone dot plot and box plot are alternatives considered in this review. The original design discussion transcript was unavailable.

## Initial screencast narration

**Prompt**

> What should I say about visual 3 and end the screencast with saying

The prompt included the `final-deliverables-2026.docx` assignment brief as reference material.

**ChatGPT response**

### Visual 3 · Track Duration by Sequence

*Show MCF10A, highlight FLD_102, then click Track 1592 near the top of the plot.*

> “The biggest difference I want to show here is between two videos of the same cell line. In MCF10A, the longest track in FLD_102 spans 384 frames. In FLD_108, the longest spans just 58.
>
> Each dot is one cell track, and its height shows how many frames it spans. The wider parts of each violin show where similar track durations are more common. Only five of the 87 tracks in FLD_102 span 200 frames or more. If I click this dot near the top, I can see that it’s Track 1592, recorded from frame 1 through frame 384.”

### Screencast closing

> “That’s what our dashboard helps you do. You can compare tracking patterns across videos, spot something unusual, and go straight to the individual track to investigate it. Thanks for watching.”

## Read-aloud script

**Prompt**

> Write a full fluent script to say

**ChatGPT response**

> “Now let’s look at how long cells were tracked across different videos. Even within the same cell line, the difference can be pretty striking. Here in MCF10A, the longest track in sequence FLD_102 spans 384 frames. In FLD_108, the longest spans just 58.
>
> Here’s how to read the chart. Each violin represents one video sequence, and each dot is an individual cell track. The higher the dot, the more frames that track spans. The wider parts of each violin show where similar track durations are more common.
>
> If I highlight FLD_102, you can see a few dots much higher than the rest. Only five of the 87 tracks in this sequence span 200 frames or more. I can click this dot near the top to see exactly which track it is. This one is Track 1592, and it spans from frame 1 through frame 384.
>
> That’s what we wanted this dashboard to make easier. You can start with a broad question about how cell tracks vary across videos, spot a pattern worth investigating, and then find the individual track behind it. Thanks for watching.”

