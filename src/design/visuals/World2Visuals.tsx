export function WhyCutVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Whole file</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className={`h-9 flex-1 rounded-sm ${i === 8 ? 'bg-retrieval' : 'bg-line'}`} />
          ))}
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">The refund line is in there. Lookup skims the pile and misses it.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">One piece</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          <span className="h-9 w-1/3 rounded-sm bg-retrieval" />
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">Fetch the stand-alone piece that answers this question.</p>
      </div>
    </div>
  )
}

export function NameChunkVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Chunk</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">A stored piece that still makes sense if you read it with no other pages open.</p>
      <p className="mt-2 font-code text-[10px] text-mid">If you cannot tell which policy it is, the writer cannot either.</p>
    </div>
  )
}

export function CleanCutVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Mid-sentence</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">“The refund window is…” and then nothing. The writer fills the blank.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The claim is incomplete.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">End of thought</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Cut at a paragraph or heading so the number stays with the rule.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The claim can stand alone.</p>
      </div>
    </div>
  )
}

export function ColdReadVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Fails cold</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">“Except as noted above.” No rule. No policy name.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Keep the rule and the exception together.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Passes cold</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Returns are 30 days, except opened software.</p>
        <p className="mt-2 font-code text-[10px] text-mid">You can use the piece with no neighbors.</p>
      </div>
    </div>
  )
}

export function TooBigSmallVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Too big</p>
        <div className="mt-2 h-9 rounded-sm bg-line" aria-hidden />
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">The needed line drowns in forty pages.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Section</p>
        <div className="mt-2 h-9 w-2/3 rounded-sm bg-retrieval" aria-hidden />
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">A paragraph or short section can answer.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Too small</p>
        <div className="mt-2 flex gap-1" aria-hidden>
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} className="h-9 w-3 rounded-sm bg-line" />
          ))}
        </div>
        <p className="mt-2 font-code text-[10px] leading-snug text-mid">One sentence loses who, when, and the exception.</p>
      </div>
    </div>
  )
}

export function IdeaSizeVisual() {
  return (
    <div className="rounded-sm border border-line bg-base p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Try, read, adjust</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">Pick a size, then score two dials: Recall@k (needed chunk arrived) and Faithfulness (write stayed on it).</p>
      <p className="mt-2 font-code text-[10px] text-mid">Tune from those scores, not from taste.</p>
    </div>
  )
}

export function OverlapBorderVisual() {
  return (
    <div className="rounded-sm border border-line bg-base p-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
          <p className="font-code text-[10px] font-bold tracking-widest text-hi">Chunk A</p>
          <p className="mt-1 rounded-sm bg-generation/20 px-2 py-1 font-code text-[10px] text-hi">Warranty lasts 90 days, except opened electronics.</p>
          <p className="mt-2 font-ui text-sm leading-snug text-hi">The complete rule fits in the shared span.</p>
        </div>
        <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
          <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Chunk B</p>
          <p className="mt-1 rounded-sm bg-generation/20 px-2 py-1 font-code text-[10px] text-hi">Warranty lasts 90 days, except opened electronics.</p>
          <p className="mt-2 font-ui text-sm leading-snug text-hi">File a warranty claim online.</p>
        </div>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Either chunk can state the rule because the full fact is shared.</p>
    </div>
  )
}

export function OverlapWasteVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">About 10%</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">50 shared of 500; 450-token stride, about 1.11× indexed text.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Measure whether boundary answers improve.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">80% overlap</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">400 shared of 500; 100-token stride, about 5× indexed text.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Returned near-duplicates can add input, wait, and cost.</p>
      </div>
    </div>
  )
}

export function HeaderPathVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Blind cut</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">“It covers 14 days, unpaid.” No policy name. A table row loses its column header.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The writer cannot resolve “it.”</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Heading path</p>
        <p className="mt-1 font-code text-[10px] text-mid">Leave → Parental leave</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Parental leave covers 14 days, unpaid.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Keep section titles and table rows intact.</p>
      </div>
    </div>
  )
}

export function TableIntactVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Shredded row</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">“Q3 4.1 —” with no product name and no column title.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The writer cannot use the number.</p>
      </div>
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Row stays whole</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Widget A · Q3 revenue · 4.1. The header travels with the cells.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Same rule for a code block: one unit.</p>
      </div>
    </div>
  )
}

export function StartDefaultVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Start size</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">About 512 tokens with a little overlap.</p>
      </div>
      <div className="rounded-sm border border-generation/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">How to cut</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Paragraph, then sentence, then a hard cut only if needed.</p>
      </div>
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Then measure</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Change the default only after your own questions score it.</p>
      </div>
    </div>
  )
}

export function WhenToDeviateVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Meaning shards</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Cuts that chase meaning alone can emit one-sentence scraps. Lookup finds a scrap. The writer cannot answer.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Too small to stand alone.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">When to change</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Use heading cuts when the file has them. Keep a floor so scraps cannot ship. Score your own questions before you drop the default.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Measure, then change.</p>
      </div>
    </div>
  )
}
