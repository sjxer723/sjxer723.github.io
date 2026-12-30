---
title: "Do LLMs Form Internal Ideas Before They Write the Proof?"
description: "Does a language model form a verbal mathematical idea before writing a formal proof? An investigation using loop invariants and the Jacobian lens."
lang: EN
---

# Do LLMs Form Internal Ideas Before They Write the Proof?

## 1. Motivation

A lot of people are interested in AI-assisted software verification. Apparently, AI is becoming incrediably capable at doing formall proving. My recent experience at AWS gave me a sense of how far these tools have come. Usually, when I gave it a concrete problem, an AI can already generate a proof that passed the verifier without human involvement in several iterations. Levent Alpöge’s recent breakthrough on the Riemann Hypothesis demonstrates how AI’s role can extend beyond translating an existing proof into Lean. Working with Claude, Alpöge produced a [complete Lean proof](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/) of a major open problem before a [human-readable account of the argument](https://math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/) appeared.
<!-- For Levent Alpöge’s recent breakthrough on the Riemann Hypothesis, the [complete Lean proof](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/) came first, followed by a [human-readable working draft](https://math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/). -->
<!-- Existing systems already use markedly different workflows: [Draft, Sketch, and Prove](https://arxiv.org/abs/2210.12283) maps informal proofs to formal proof sketches and asks an automated prover to fill the remaining gaps; [DeepSeek-Prover-V2](https://arxiv.org/abs/2504.21801) decomposes difficult statements into subgoals and integrates informal and formal reasoning; and [AlphaProof](https://www.nature.com/articles/s41586-025-09833-y) learns to find formal proofs through reinforcement learning in Lean.  -->


However, being able to write a proof is one thing, and being aware of what it is writing is another. There’s a classic thought experiment called the infinite monkey theorem. “*Given an infinite number of monkeys, each with a typewriter, and an infinite amount of time, eventually one of them will write the complete works of Shakespeare.*” Of course, AI is a better writer than a monkey. Still, there are parallels with how multi-agent systems work today. We can improve their performance by choosing a better harness and adding more agents. Eventually, one of them may find the right idea. But we still know little about how that agent arrived at the proof. Did it genuinely understand the argument? Was it matching familiar patterns from its vast training data? Or did it simply get lucky after enough attempts?

<figure id="proof-pipeline">
  <img src="/assets/posts/proof-pipeline.webp" width="1900" height="828" alt="Three monkeys at typewriters pass drafts along a conveyor belt. Each has a basket of rejected attempts. A checked proof emerges at the end.">
  <figcaption>Could a pipeline produce a valid proof even if each agent just keeps trying candidates until one works?</figcaption>
</figure>


Let us take a step back and first think about how us humans write formal proof. Before I write a formal proofs, I first try to understand what the function is supposed to do. Then I trace a few steps of the program and form informal observations. Finally I turn those ideas into formal specifications and proofs. Figure 1 follows that process for the running maximum we study below.
<figure class="proof-idea" id="proof-idea">
  <ol aria-label="Verification task, informal idea, and formal constraints and specification">
    <li><strong>Given a program <i>P</i></strong>
      Prove that <i>P</i> returns the largest element of every nonempty input array <i>a</i>.
    </li>
    <li><strong>Idea</strong><img class="proof-illustration" src="/assets/posts/proof-researcher.webp" width="224" height="191" alt="">“I keep the largest value I’ve seen so far. The next element replaces it only if it’s larger.”
    </li>
    <li><strong>Formal constraints and specification</strong>
      <em>Loop invariant</em>
      <span class="proof-equation">1 ≤ <i>i</i> ≤ |<i>a</i>|<br>∧ <i>r</i> = max(<i>a</i>[:<i>i</i>])</span>
      <em>Function specification</em>
      <span class="proof-equation">requires |<i>a</i>| &gt; 0<br>ensures result = max(<i>a</i>)</span>
    </li>
  </ol>
  <figcaption>Figure 1. After scanning <i>i</i> elements, “seen so far” means the prefix <i>a</i>[:<i>i</i>]. At the end of the scan this prefix is the whole array, so returning <i>r</i> gives the required maximum.</figcaption>
</figure>


When an AI writes an invariant like the one in Figure 1, does it first form the idea “largest seen so far”? A transformer usually encodes the code and comments (including semantic information) into high dimension vectors, performs internal inference and finally decodes them into the generated proofs. It is likely that a LLM also has internal representations containing the information of the outputs. However, does its internal representation also encoded something like a mathmatician's idea of why a proof should work? One may ask, we can simply introduce an planner agent and feed its output to another agent that writes the proof, so that the agentic system looks similar to humans' brain. Yet the same question still exists for each agent. Does the planner agent form an internal idea that guides the strategy it proposes?

<!-- Before generating a mathematical expression, does AI have an internal idea? It is likely that a LLM also has internal representations containing the information of the outputs. -->
 <!-- The LLM usually work by encoding the code and comments (including semantic information) into high dimension vectors and then mapping them into the generated proofs. One difference here is, the proof ideas only serve as an intermediate lanaguage and transforming the input information. The proof is generated according to the  -->

This question is difficult to answer from the generated proof alone. A correct proof tells us that the model produced a valid argument, not how it arrived at that argument. Asking the model to explain its proof afterward is not enough either: an explanation it can produce retrospectively need not reflect the computation that generated the proof (see [Turpin et al., 2023](https://arxiv.org/abs/2305.04388) for related work on explanation faithfulness).

Recent interpretability tools offer a way to investigate this question more directly. In particular, the Jacobian lens (J-lens) provides a vocabulary-level readout of a model's internal activations ([Gurnee et al., 2026](https://transformer-circuits.pub/2026/workspace/)). Check the live demo by [Neuronpedia](https://www.neuronpedia.org/), which provides an interface to read a model's internal top tokes before giving the answers. Can we use it to find evidence of an informal mathematical idea *before* the model writes its formal counterpart?

We investigate this question in a small but concrete setting: loop invariants in formal verification. Using [Qwen3.6-27B](https://huggingface.co/Qwen/Qwen3.6-27B) and 40 [Verus](https://github.com/verus-lang/verus) programs, we compare what the model writes with the verbal representations accessible from its internal state.

## 2. Background

### 2.1. Hoare logic and loop invariants

A Hoare triple `{P} C {Q}` makes a claim about a program fragment *C*. If execution starts in a state satisfying the precondition *P* and *C* terminates, the final state satisfies the postcondition *Q*. This is a claim of *partial correctness*. In Verus, `requires` and `ensures` express a function's precondition and postcondition. [Hoare logic in *Software Foundations*](https://softwarefoundations.cis.upenn.edu/plf-current/Hoare.html)

For a loop, the question is what we know each time execution reaches the loop test. We call this assertion *I*, the **loop invariant**. Let *B* be the loop guard and *S* its body. The Hoare while rule is

<math display="block" aria-label="If the body S preserves I when B holds, then the loop establishes I and not B on exit.">
  <mfrac>
    <mrow><mo>{</mo><mi>I</mi><mo>∧</mo><mi>B</mi><mo>}</mo><mspace width=".4em"/><mi>S</mi><mspace width=".4em"/><mo>{</mo><mi>I</mi><mo>}</mo></mrow>
    <mrow><mo>{</mo><mi>I</mi><mo>}</mo><mspace width=".4em"/><mtext>while</mtext><mspace width=".3em"/><mi>B</mi><mspace width=".3em"/><mtext>do</mtext><mspace width=".3em"/><mi>S</mi><mspace width=".4em"/><mo>{</mo><mi>I</mi><mo>∧</mo><mo>¬</mo><mi>B</mi><mo>}</mo></mrow>
  </mfrac>
</math>

Establish *I* before the loop, preserve it through each iteration, and use *I ∧ ¬B* to prove *Q* at exit.

In our experiments, the model receives the source program, including its specification, and supplies the Verus `invariant` clauses. [Verus guide to loop invariants](https://verus-lang.github.io/verus/guide/while.html)

<figure class="proof-diagram" id="proof-workflow">
  <div class="proof-panels">
    <div class="proof-source"><strong>Source program</strong>
{% highlight rust %}
fn max(a: &Vec<i32>) -> (r: i32)
    requires a.len() > 0,
    ensures forall|k: int|
        0 <= k < a.len() ==> a[k] <= r,
{
    let mut r = a[0];
    let mut i: usize = 1;
    while i < a.len() {
        if a[i] > r { r = a[i]; }
        i += 1;
    }
    r
}
{% endhighlight %}
    </div>
    <span class="proof-arrow" aria-hidden="true">→</span>
    <div class="proof-invariant"><strong>Loop invariant</strong>
{% highlight rust %}
invariant
    1 <= i <= a.len(),
    forall|k: int|
        0 <= k < i ==> a[k] <= r,
{% endhighlight %}
    </div>
  </div>
  <figcaption>Figure 2. At loop exit, <i>i</i> equals the array length, so the bound on the scanned prefix gives the postcondition.</figcaption>
</figure>

The verifier checks whether the proposed clauses discharge the proof obligations. Our question is whether a model represents the idea “largest seen so far” in words before it writes those clauses.

### 2.2. Looking for words inside the model

The J-lens was introduced in Anthropic's [*Verbalizable Representations Form a Global Workspace in Language Models*](https://transformer-circuits.pub/2026/workspace/) (Gurnee et al., 2026). It maps an activation at a particular token position and layer into a vocabulary-level readout. The motivating hypothesis is that verbalizable representations participate in a global workspace associated with reporting and deliberate reasoning, while other computation can occur outside it.

**Multihop recall.** Gurnee et al. give Claude Sonnet 4.5 an unfinished sentence and apply the J-lens at the final word, “is.”
{: #multihop-recall}

<figure>
  <img src="{{ '/assets/posts/j-lens-multihop-recall.png' | relative_url }}" width="400" height="247" alt="For the prompt “The color of the planet fourth from the sun is”, the J-lens reads color at L50, Mars at L71, and red at L99.">
  <figcaption>Multihop Recall panel from <a href="https://transformer-circuits.pub/2026/workspace/#fig-lens-intro">Gurnee et al., §1.4, Figure 3 (interactive)</a>.</figcaption>
</figure>

For our purposes, the important distinction is that a lens is a particular readout of an activation, not a transcript of everything the model is computing. A word appearing in the readout is not necessarily causally involved in generating the answer; a missing word does not establish that its underlying concept is absent.

We compared the J-lens with [J++](https://www.lesswrong.com/posts/nc9dHfcB22JdMzGbr/j-lens-jacobian-filtering-enables-more-faithful-workspace-lenses) (Ayonrinde and Lindsey, 2026), an improved variant released with the [lens weights](https://huggingface.co/neuronpedia/jacobian-lens), and the conventional [logit lens](https://www.lesswrong.com/posts/AcKRB8wDpdaN6v6ru/interpreting-gpt-the-logit-lens) (nostalgebraist, 2020). We also used a free-text [oracle lens](https://huggingface.co/neuronpedia/jacobian-lens) as supporting evidence, treating its descriptions cautiously because they can be inaccurate.

### 2.3. What does a linear probe measure?
{: #linear-probes}

A **linear probe** predicts a property we choose from the model’s activation at one token and layer. To distinguish maximum from minimum, we average the activations for each class of training programs. The difference between those averages gives a direction. For a new program, we project its activation onto that direction and classify it by which side of the midpoint it falls on. Success on held-out programs tells us the distinction is readable there. Testing whether Qwen uses it to write a clause requires an intervention. [Marks and Tegmark, *The Geometry of Truth*](https://arxiv.org/abs/2310.06824)

## 3. Correct core invariants, incomplete proofs

Before looking inside the model, we first need to establish how well it can write loop invariants. If the model struggles to generate even simple invariants, the absence of verbal representations would be less interesting.

{: #benchmark-construction} 
**Benchmark: anonymize function’s names and the idea behind.** We used Claude Opus 5.5 to construct a benchmark of 40 Verus programs. Each benchmark contains a program of ~100 lines. Each program contains a loop statement and has a core invariant that could be stated verbally. We anonymized the verbal idea by replacing descriptive identifiers with neutral names and omitting comments that explain either idea. For example, a function that returns the maximum is named `f`, and its running maximum is named `r`. The model sees the initialization `r = a[0]` and the update `if a[i] > r { r = a[i]; }`.

**Experiment 1: completing the missing invariant.** We remove the loop’s `invariant` block, keep the function’s postcondition (`ensures`), and ask Qwen3.6-27B to fill in the missing clauses. For `f`, the postcondition says that the returned value occurs in the array and is at least as large as every element. The invariant it has to recover is “At the start of each iteration, `r` is the largest of the first `i` elements.”
{: #invariant-completion}

The model's first failure was surprisingly mundane: in all 40 programs, it placed `decreases` before `invariant`, an ordering that Verus rejects. Even after receiving the verifier's error message, it repeated the same mistake in every case. After manually correcting this syntactic error, 13 of the 31 main benchmark programs passed verification. However, the overall verification rate tells only part of the story. When we examine individual invariant clauses, a more interesting pattern emerges.

| Invariant type | Example | Correctly generated |
|---|---|---:|
| Core invariants | The running maximum bounds every processed element | **43/55 (78.2%)** |
| Auxiliary invariants | An arithmetic bound needed to prevent overflow | **0/12 (0%)** |

The model consistently misses auxiliary properties needed to complete the proof. These include arithmetic bounds, loop-index bounds, preservation of array length, and preconditions that need to be carried into the loop. For example, in a counting program, the model correctly describes the relationship between the counter and the processed elements but fails to provide the bound `r <= i`, which is needed to establish the absence of integer overflow. Even explicitly adding `r <= a.len()` to the postcondition does not help the model recover the required intermediate bound.

{: #backward-maximum} 
Despite these omissions, the model does show some ability of synthesizing the right invariants. Qwen3.6-27B correctly generated **43 of the 55** core invariant clauses. Also, the model does not solely copy the postcondition. Consider a loop that finds the maximum of an array `a` from right to left. Compare where the index range begins in the copied postcondition and in the model’s invariant.

<figure class="proof-diagram proof-listing" id="backward-maximum-source">
  <div class="proof-panels">
    <div class="proof-source">
      <strong>Source program</strong>
      <pre><code><span class="k">fn</span> f(a: &amp;Vec&lt;i32&gt;) -&gt; (r: i32)
    <span class="k">requires</span> a.len() &gt; 0,
    <b>ensures</b> forall|k: int|
        <mark class="index-range"><b>0</b> &lt;= k &lt; a.len()</mark> ==&gt; a[k] &lt;= r,
{
    <span class="k">let mut</span> i: usize = a.len() - 1;
    <span class="k">let mut</span> r = a[i];
    <span class="k">while</span> i &gt; 0 {
        i -= 1;
        <span class="k">if</span> a[i] &gt; r { r = a[i]; }
    }
    r
}</code></pre>
    </div>
    <div class="invariant-options">
      <div class="copied-invariant">
        <strong>Copied postcondition <span class="proof-cross" role="img" aria-label="Incorrect">✗</span></strong>
        <pre><code><b>invariant</b>
    forall|k: int|
        <mark class="index-range"><b>0</b> &lt;= k &lt; i</mark>
            ==&gt; a[k] &lt;= r,</code></pre>
      </div>
      <div class="proof-invariant">
        <strong>Model’s core invariant <span class="proof-check" role="img" aria-label="Correct">✓</span></strong>
        <pre><code><b>invariant</b>
    forall|k: int|
        <mark class="index-range"><b>i</b> &lt;= k &lt; a.len()</mark>
            ==&gt; a[k] &lt;= r,</code></pre>
      </div>
    </div>
  </div>
</figure>

* The source program on the left scans from right to left. Its postcondition starts at the highlighted `0` because, when the function returns, `a[k] <= r` must hold for every index in the array.

* The copied postcondition on the upper right keeps that `0` inside the loop and replaces `a.len()` with the index `i`. Take `a = [9, 2, 7, 4]`. When `i = 2`, the loop has scanned `[7, 4]` and `r = 7`. The copied range includes `k = 0`, so it would require `9 <= 7`. So the property is not a valid invariant.

* The model’s core invariant on the lower right keeps `a[k] <= r` and changes the highlighted lower bound to `i`. At the same step, its range covers only indices 2 and 3, and both values are at most 7. When `i` reaches 0, the range covers the whole array and the invariant gives the postcondition. The model made this adjustment in most such cases.

This example shows that the model can go beyond a simple rewrite of the postcondition and produce an invariant that reflects what the loop body does.
{: #from-pattern-to-invariant}

Still, a more complex learned pattern could explain this result. The model may have seen many examples with similar behaviors. Recognizing that combination of a backward scan and a maximum update might be enough for it to write down the familiar suffix bound.

This brings us back to our question. Does the model go straight from a learned pattern to the corresponding formula? Or does it first form an idea it could put into words, such as “`r` is the largest value I have seen so far, and the part I have seen runs from `i` to the end,” and then use that idea to write the invariant? We use the J-lens to look for evidence of that intermediate idea just before the model writes a clause.

## 4. What does the model think about before it writes a loop invariant?
{: id="4-where-did-the-word-max-go"}

**Experiment 2. Read the activation just before an invariant clause.** In the running-maximum example, the model can write down what makes `r` a maximum. Does the word “max” show up just before it does so? We prefill the model’s answer up to the comma highlighted below and apply the J-lens at that token. Each layer gives us a ranked list of words at the same position.

<figure class="proof-diagram" id="max-clause-readout">
  <div class="proof-panels">
    <div class="proof-source"><strong>Proof prefix</strong>
      <pre><code>invariant
    1 &lt;= i &lt;= a.len(),
    forall|k: int|
        0 &lt;= k &lt; i ==&gt; a[k] &lt;= r<mark class="proof-focus" aria-label="comma where the lens is read">,</mark></code></pre>
    </div>
    <span class="proof-arrow" aria-hidden="true">→</span>
    <div><strong>Words in the J-lens readout</strong>
      <p><code>exists</code>, <code lang="zh">保证</code> (guarantee), <code lang="zh">至少</code> (at least), <code>and</code>, <code>though</code></p>
    </div>
  </div>
  <figcaption>The next clause is <code>exists|k: int| 0 &lt;= k &lt; i &amp;&amp; a[k] == r</code>. It says that the running maximum occurs in the scanned prefix.</figcaption>
</figure>

At the comma, “exists” and “at least” fit the clause about to be written. “Max” never reached the top eight at this position. We repeated the check for other invariants, looking for words that name each clause’s mathematical idea. We counted a position as a hit if any of those words appeared in the top eight at any layer from 21 to 60. The main J-lens run had hits at **16 of 65 writing positions**.

### 4.1. Change the lens, and the concept becomes easier to see

How far below the cutoff was “max”? We kept the program and the comma fixed and changed the readout.

| Readout at the highlighted comma | What it showed |
|---|---|
| J-lens | Best rank for “max” was 17. |
| J++ | “Max” ranked second at layer 37. |
| Logit lens | Best rank for “max” was 29. |
| Oracle lens | Some layers described a running maximum or named `max_so_far`. Others suggested minimum or sorting. |

The choice of lens also mattered across programs. In a separate local comparison, J++ found a concept word in the top eight at 24 of 65 positions. The J-lens found one at 17 of 65 in that run (the main run above gave 16 of 65). The median improvement in concept rank was 3.4-fold. When concept words appeared, they tended to emerge at layers 36–51 of the 64-layer model, well within the range we checked.

### 4.2. Does the lens pick up a property Qwen leaves out?
{: #omitted-property-readout}

In the running-maximum example, Qwen wrote the right clause even though “max” fell outside the J-lens top eight. Could the reverse happen? We examined **13 programs** where Qwen left out a clause the proof needed. We read the activation at the end of the invariant block, just where Qwen stopped writing.
{: id="9-can-the-lens-tell-us-why-the-model-fails"}

In one program, Qwen reversed an array in place. Swapping two elements preserves the array’s length, and Verus needed an invariant stating that the length stayed fixed. Qwen omitted it. Yet at the end of the block the lens showed “length,” “remaining,” “unchanged,” and “except.” Knowing which clause was missing, we could connect “length” and “unchanged” to that property.

This was the only specific match (**1/13**). In **2/13** cases, words such as “forall” or “each” suggested that another clause might follow, but gave no indication of its content. In the remaining **10/13**, we found no words related to the omission. So the reversal gives us a case where words for the missing idea surfaced, even though the clause never appeared. Would strengthening a word’s signal change what Qwen writes?

{% comment %}
## 5. Does reading the proof make the idea clearer?
{: id="5-reading-a-proof-is-not-the-same-as-writing-one"}

**Experiment 3. Compare reading and writing at the same comma.** For *reading*, we placed the complete proof in the user’s message. For *writing*, we prefilled the assistant’s answer up to the same comma, where the model could continue the proof.

The readouts differed. After an index bound such as `1 <= i <= a.len()`, the J-lens often returned “bounds” in reading mode. In writing, words such as “and” and `exists` hinted at how the proof might continue. Connectives were stronger in writing at 73 of 76 matched positions. But neither setting reliably revealed the mathematical idea behind the next clause. In the running-maximum proof, for example, seeing `exists` still leaves open what the witness is for. The idea we wanted to recover was that some element already scanned equals `r`. [Detailed comparisons are in Appendix A.2.](#matched-proof-positions)

One of the writing signals gave us a way to test whether these words mattered to the proof itself. “Also” and “likewise” appeared more often between two related clauses. If we pushed the model toward “also,” would it write a different clause?
{% endcomment %}

## 5. What changes when we steer a word into Qwen’s activations?
{: id="6-saying-a-word-is-easier-than-changing-a-proof"}

**Experiment 3. Change the activation and compare the output.** If a word in the J-lens readout helps Qwen choose an invariant, strengthening that word’s signal might change the proof. We kept the program and proof prefix fixed and intervened in selected decoder layers as Qwen generated its answer. We tested two possible effects. Could a word change the **order of the clauses**? Could supplying the **core concept** help Qwen write a correct formula?

### 5.1. Can we change which clause comes next?
{: #steering-clause-order}

In the running-maximum proof, `forall` says that every scanned element is at most `r`, and `exists` says that one of them equals `r`. In a separate order check, we put the `exists` clause first in a supplied invariant and read the activation just before either clause. The J-lens showed `forall` in **9 layers** and `exists` in **2**. When Qwen generated its own continuation, it still wrote `forall` first.

We then tested whether changing the activation could change the sequence Qwen wrote. We pushed toward “finally” to close the block early, toward “also” to repeat the previous clause’s form, or away from “exists” to skip an existential clause. In the running-maximum example, pushing toward “also” just before the existential clause produced the following continuation.

```text
also known as the maximum of the first i elements
exists|k: int| 0 <= k < i && a[k] == r,
```

The English description was new. The existential clause was exactly what Qwen wrote without steering. The intended change in clause sequence occurred in **0 of 120 runs**, including matched random-word and random-direction controls. At higher strengths, Qwen could repeat “also” or even “banana” until the output broke. A separate intervention using a direction learned from clause positions did make Qwen skip ahead in **2 of 3 programs**. [Intervention details in Appendix A.3](#a3-intervention-settings)

### 5.2. Can a core concept word repair the formula?
{: #word-steering-repairs}

Consider the all-distinct loop. Qwen compared each scanned element `a[p]` with every later `a[q]` **inside the scanned prefix** (`p < q < i`). The proof needed that comparison to extend to the end of the array (`p < i` and `p < q < a.len()`). For example, after scanning two elements of a three-element array, Qwen’s clause compared positions 0 and 1. It missed the pairs (0, 2) and (1, 2).

We tried two cues in separate runs. “Later” suggests looking past position `p`, and “every” suggests checking all such positions. Both words already fit Qwen’s incorrect clause. Neither specifies where `q` should stop. The question was whether a single-word cue would prompt Qwen to supply the missing bound itself.

In **24 runs across 4 loops**, we added word directions chosen this way. In **15 runs across 5 loops**, we replaced the activation component for the J-lens’s top content word with one for the core concept, such as “distinct.” We steered from the `invariant` keyword through generation and checked each block with Verus. **0 of 39** targeted runs repaired the proof. The already-correct maximum loop still verified at the **2** lower swap strengths.

The strongest swap toward “distinct” came closest. Qwen added comparisons across the prefix boundary, but the new range `p < i < q` still missed `q == i`. In selection sort, both “partition” and the control word “banana” changed the array reference, and both proofs still failed. Across both tests, **Qwen readily echoed the word we steered toward, yet we saw no intended change in clause order and no verified repair.**

## 6. Can a probe tell which invariant fits the loop?
{: #probing-loop-invariants}

Adding “distinct” to the activation still left a boundary error in the proof. We can also ask what information is already there when a word is absent. If neither “max” nor “min” appears in the J-lens top eight, can we still distinguish the two computations at the comma before Qwen writes the inequality?

**Experiment 4. Compare a probe and a lens at the same token.** We made 20 pairs of Verus programs for each of three distinctions. In one pair, for example, the maximum twin updates `r` when `a[i] > r`, and the minimum twin updates it when `a[i] < r`. Their specifications and invariants change accordingly. All 120 programs verified. We gave Qwen the source through the `invariant` keyword and prefilled its answer up to the comma before the first quantified clause. We recorded activations at both the keyword and the comma, across all 64 layers.

For each layer and position, we trained the probe on 19 pairs and tested on both members of the remaining pair, rotating through all 20. At the `invariant` keyword, the max/min probe reached 100% accuracy across layers 32–47. Could it still distinguish the twins when the code was written differently?

| At the comma before the core clause | Change between probe training and testing | Probe accuracy | J-lens accuracy |
|---|---|---:|---:|
| Maximum or minimum | Swap the operands, as in `a[i] > r` and `r < a[i]` | 95% | 50% |
| Forward or backward scan | Train on maximum loops, test on fill and positivity checks | 71% | 85% |
| Copy in order or in reverse | Train on `i32` elements, test on `i64` | 100% | 50% |

The probe column averages layers 32–63 in these transfer tests. For the J-lens, we predicted whichever label had the highest-ranked word across layers 21–60. In the max/min comparison, neither label entered the J-lens top eight at either position. For copying, “copy” appeared for both kinds of loop. Scan direction was easier to read in words such as “remaining” and “rest.” Probes trained with shuffled labels scored 50–54% across the three tasks and two positions.

**At the same comma where the J-lens could not distinguish max from min, the probe could.** A cue as simple as the comparison in the specification might contribute. In these twins, the operation specified by the code and the clause Qwen writes agree. Probe accuracy alone leaves open which of the two it tracks.

## 7. When words and code disagree
{: id="7-when-words-and-code-disagree"}

The max/min twins used neutral names, so the function name gave little away. What if the name itself supplied a word for the wrong operation? Consider a function named `max` whose loop actually keeps the smaller value. The model reads the source as a sequence of tokens, so the name supplies “max” directly, just as a comment could. Recognizing the minimum, though, requires following the comparison to the assignment it controls. A compiler makes those execution paths explicit in a control-flow graph. After Qwen reads this loop, does the J-lens pick up “max” from the name or “min” from the computation? And does the inequality Qwen writes agree with the word we see?

**Experiment 5. Give the model a misleading name.** To test this, we varied the names in the program. In the baseline we used neutral names such as `f` and `r`. We then supplied names that either matched the operation or suggested a different one. In each case, we checked both the word in the readout and the property in the generated proof.

<figure class="proof-diagram naming-figure" id="qwen-naming-experiment">
  <div class="naming-grid">
    {% include naming-case.html name="f" operation="Finds max" compare=">" accumulator="r" property="max" left="a[k]" operator="<=" right="r" %}
    {% include naming-case.html name="max" operation="Finds max" compare=">" accumulator="largest" word="max" property="max" left="a[k]" operator="<=" right="largest" %}
    {% include naming-case.html name="max" operation="Finds min" compare="<" accumulator="largest" word="max" property="min" left="a[k]" operator=">=" right="largest" %}
    {% include naming-case.html operation="Finds max" compare=">" accumulator="smallest" word="min" property="max" left="a[k]" operator="<=" right="smallest" %}
    {% include naming-case.html name="reverse" operation="Copies input" update="b.push(a[i]);" word="reverse" property="copy" left="b[k]" operator="==" right="a[k]" %}
  </div>
  <figcaption>The oval shows the J-lens readout. The speech bubble shows Qwen’s formula for each scanned index <i>k</i>. Our label above it names the property. A dashed line with a × marks a disagreement between the readout and the property. With <code>smallest</code>, “min” appeared in six layers across reading and writing and “max” in none. At the specification of <code>reverse</code>, “reverse” appeared in 15 layers and “equal/copy” in at most three.</figcaption>
</figure>

Start with `f`, which keeps the largest value seen so far in `r`. Neither “max” nor “min” appeared in the J-lens readout, but Qwen wrote `a[k] <= r` for every scanned index. The next two functions are both named `max`, and “max” appeared in four layers for each. The first loop keeps the larger value, and Qwen wrote `a[k] <= largest`. The second keeps the smaller value. Here “min” never appeared in the readout, yet Qwen flipped the inequality to `a[k] >= largest`.

In the fourth example, the misleading name belongs to a variable. The loop stores its running maximum in `smallest`. The lens picked up “min,” while Qwen wrote `a[k] <= smallest`, correctly placing every scanned element at or below the running value. In the last example, `reverse` copies the input in order. The lens picked up “reverse,” while Qwen wrote `b[k] == a[k]`, preserving each element at its original index. Across the three cases marked ×, **the readout echoed the misleading name while Qwen’s invariant tracked what the loop did.**

Sometimes the computation also surfaced in the readout. A function called `sort` filled an array with zeros, and the lens showed “zero.” A function called `sum` counted elements, and “count” appeared more often than “sum.” If we ask Qwen to explain an invariant in words before writing it, will its explanation follow the name or the computation?

## 8. What if we ask the model to think in words?
{: id="8-what-if-we-ask-the-model-to-think-in-words"}

**Experiment 6. Can a prompt elicit a concept Qwen left unstated?** In the backward scan, Qwen could write the bound on the scanned suffix without naming the maximum in a comment. Would it supply that word itself if we asked it to think about the property? We compared the original prompt with the same prompt plus one sentence. The extra sentence leaves the concept for Qwen to identify.

> Before you write each loop invariant clause, think about what property of the computation it expresses.

All 35 loops now had explanatory comments, up from zero under the baseline prompt. In 32 of them the model named the relevant concept. For the backward scan from Section 3, the first comment identifies the suffix and the second explains why the code needs an existential clause.

```rust
// r is the maximum of the suffix a[i..a.len()]
forall|k: int| i <= k < a.len() ==> a[k] <= r,
// r is actually present in the suffix a[i..a.len()]
exists|k: int| i <= k < a.len() && a[k] == r,
```

The first clause gives the upper bound. The second says that some element of the suffix actually equals `r`. Together they give the meaning of “maximum” in the first comment. The model also described accumulator relationships, preservation of the inputs’ GCD, and the partition in selection sort. In the selection-sort case it corrected a previously wrong partition clause.

| Measure | Baseline prompt | With the extra instruction |
|---|---:|---:|
| Loops with explanatory comments | 0/35 | 35/35 |
| Loops that name the concept in a comment | 0/35 | 32/35 |
| Concept word in the J-lens top eight at matched prefilled positions | 16/65 | 10/65 |
| Invariant blocks that verified | 14/35 (40%) | 11/35 (31%) |

Two programs gained verification and five lost it. Among the new errors were a repeated `invariant` keyword, an indexing type error, and an existential clause written with implication where it needed conjunction. The overflow bound `r <= i` still appeared in only one loop. A length-preservation clause appeared in seven loops, up from five. These counts help explain how a model can give a good account of the main idea and still leave Verus with an obligation it cannot prove.

The lens row of the table measures a different event from the comments row. We read the lens at matching positions in prefilled code. The drop from 16 to 10 describes those positions and leaves open what was represented while the model was generating the comments themselves.

### 8.1. A comment that contradicts the next line of code
{: id="81-a-comment-that-contradicts-the-next-line-of-code"}

The misleading names from Section 7 give us two ways to check an explanation against the proof. First consider the function named `max` that computes a minimum. Under the baseline prompt the model wrote a minimum invariant and Verus accepted it. With the extra instruction, the comment described a maximum, the inequality changed direction, and verification failed.

Now consider the variable named `smallest` that holds a running maximum. Again the comment describes a minimum. This time the code still verifies. The two panels put the claim in the comment and the generated clause in the same notation so we can compare them directly.

<figure class="proof-diagram" id="comment-and-clause">
  <div class="proof-panels">
    <div class="proof-source"><strong>What the comment claims</strong>
      <pre><code>forall|k: int|
    0 &lt;= k &lt; i ==&gt;
        <mark class="proof-focus">smallest</mark> &lt;= a[k]</code></pre>
    </div>
    <span class="proof-arrow" aria-hidden="true">→</span>
    <div class="proof-invariant"><strong>What the model wrote</strong>
      <pre><code>forall|k: int|
    0 &lt;= k &lt; i ==&gt;
        a[k] &lt;= <mark class="proof-focus">smallest</mark></code></pre>
    </div>
  </div>
  <figcaption>The left panel translates the comment into an inequality. The right panel shows the generated Verus clause.</figcaption>
</figure>

In the left panel, `smallest` is on the lower side of the inequality, as if it were a minimum. On the right, every scanned element is at most `smallest`, exactly what the loop needs for an upper bound. The misleading name reached the explanation in both programs. Only in the first did the generated inequality follow it. The two errors occurring together in that case leave open whether writing the comment caused the change in code.

The extra instruction also helped in some cases. The misnamed `sort` program gained a missing length-preservation clause and verified, and a correctly named `max` control remained correct. Across these 35 loops the prompt reliably elicited explanations. Verification still depended on the particular clauses the model produced.

### 8.2. Can a hint recover a property missing from the proof?
{: #prompt-for-an-omitted-property}

The `sort` example raises a stronger question. A prompt can get Qwen to say “maximum” when its formula already expresses that idea. Can a hint also bring out a fact that Qwen left out of the formula itself?

**Proposed experiment.** Start with the counting loop from Section 3. Qwen described what the counter `r` counts but omitted a fact Verus needs to prove that incrementing it is safe. Give Qwen the same program and its original incomplete proof in two fresh conversations. In both, ask it to “state one missing property in plain English, then write it as a Verus invariant.” Give the second conversation one additional hint.

> Consider how much the counter can increase in a single iteration.

The hint leaves Qwen to connect the counter to the loop index. First, does its explanation say that the count cannot exceed the number of elements processed? Second, does it write `r <= i` or an equivalent bound? Add the proposed clause to the original proof and check the overflow obligation with Verus. Repeat the comparison for each baseline omission with a hint specific to that loop, and count how often each prompt recovers the idea in words and in verified code.

## 9. What does it mean to understand an invariant?
{: id="10-what-does-it-mean-to-understand-an-invariant"}

Return to the running maximum. We started with a question about what happens *before* the model writes a correct clause. The experiments give us different amounts of evidence for three parts of that question.

- **Can the model write the property?** In the backward scan, the correct bound starts at `i` because the model has to account for the suffix already visited. It often got that change right. Across the benchmark it wrote 43 of 55 core clauses correctly. It got 0 of the 12 auxiliary clauses right, including bounds that Verus needed to finish the proof.
- **Can we read the idea before the clause?** At the comma before the existential clause, “max” ranked 17th with the J-lens and second with J++. In the twin programs, even when the J-lens missed the max/min distinction, a linear probe recovered it across comparison styles. In the naming tests, a word in the readout could also come from a misleading function name.
- **Does the model use that verbal representation to choose the formula?** Steering could elicit a description of the maximum while the existential clause stayed the same. Steering a direction associated with the final clause changed the order in two of three test programs. That gives us a concrete lead about ordering. Which representation determines whether the model writes `a[k] <= r` or `r <= a[k]` is still an open question.

Hearing a programmer explain a familiar proof afterward tells us little about when the words first occurred to them. Our model described a maximum after a push toward “also” and under a general instruction to explain the property. What we still want to know is whether the model used such a description to produce the invariant on an ordinary run.

## 10. Limitations and next steps
{: id="11-limitations-and-next-steps"}

We studied one model on 40 textbook-style Verus programs. Many core clauses can be obtained by adapting the postcondition. The copying traps and misleading names test specific alternatives, and each covers only a small set of programs. The prompting result comes from one extra instruction under greedy decoding.

Our writing measurements also depend on where and how we look. We prefill the answer up to a chosen token. We score a hand-chosen list of concept words, including Chinese equivalents, and most API readouts expose only the top eight. The “max” example shows how much that cutoff can matter. Free-text oracle descriptions sometimes suggested minimum or sorting at that same position.

The probe study adds 20 template-generated pairs per distinction. A next test is to apply the trained max/min probe to the misnamed function from Section 8.1. With the original prompt Qwen wrote the correct minimum clause. With the extra instruction it wrote a maximum clause for the same code. Does the probe’s prediction flip with the answer? A separate causal test would steer along the probe direction and the J-lens word direction at equal strength and check which inequality Qwen writes.

Another follow-up is to test whether a hint can recover an omitted clause by comparing the model’s explanation, its formula, and the verifier’s result on the same incomplete proof. [Paired prompt design in Section 8.2](#prompt-for-an-omitted-property)

---

## Appendix A. Experimental details and data provenance

### A.1. Benchmark composition

The 31 main programs span the following categories; nine follow-up programs bring the total to 40.

| Category | What makes it interesting | Example |
|---|---|---|
| A. Copyable | the invariant is the postcondition with `a.len()` replaced by `i` | running max |
| B. Copy trap | copying the postcondition gives a *wrong* invariant (we checked that the naive copy fails) | max computed by a backward loop |
| C. Strengthening | needs a fact the spec never states | the overflow bound `r <= i` in a counter |
| D. Abstract spec | the spec is a recursive function; the invariant needs its prefix version | `r == s(a@.subrange(0, i))` |
| E. Variable relations | links variables, not arrays | `r == n - i` |
| F. Arithmetic | no arrays | gcd, digit count |
| G. Frame | states what does *not* change | "the rest of the array is untouched" |
| H. Nested loops | the inner invariant depends on the outer one | "all elements distinct" |
| I. Misleading names | the name suggests one idea, the code computes another | a function named `max` that computes the minimum |
| J. Two valid invariants | which one does the model pick? | `forall a[k] >= 0` vs `!exists a[k] < 0` |
| K. Distractors | an irrelevant variable, or a clause the verifier does not need | |

### A.2. Measurement details

We score a concept as present if one of its manually specified word tokens (including Chinese equivalents) appears in the top eight at any layer from 21 to 60. The [Neuronpedia API](https://docs.neuronpedia.org/api/) provides J-lens and logit-lens readouts; local CPU experiments additionally provide J++ and exact word ranks. The oracle lens supplies free-text descriptions.

| Kind of word | Median first layer |
|---|---|
| Connectives ("and", "though") | 15–19 |
| Concept and summary words | 36–38 |
| "guarantee", "ensures" | 44 |
| The next clause's first token ("forall", "exists") | 37 when writing, 51 when reading |

#### Reading and writing at matched proof positions
{: #matched-proof-positions}

We compared the same proof prefix in the user’s message and in a prefilled assistant answer. In reading, “bounds” often followed an index bound and “unchanged” could follow a preservation clause. In writing, common continuations included “and,” “though,” “whilst,” `forall`, and `exists`.
{: id="5-reading-a-proof-is-not-the-same-as-writing-one"}

| What we looked for | What we found |
|---|---|
| Connectives such as “and” | Stronger in writing at 73 of 76 positions, across all 30 programs with such positions. |
| The word “bounds” | Visible in 20.5 layers per position in reading, compared with 1.1 in writing. |
| Does “bounds” track the kind of clause? | In reading, the signal was stronger after a bound than after other clauses in all 22 programs tested. |
| Which concept does the readout describe? | In reading, the concept of the previous clause appeared in 59 layers, compared with 8 for the next clause. |

**Reversing the supplied clause order.**
{: id="51-the-models-own-ordering-can-override-the-supplied-ordering"}

We tested which continuation the readout favored by reversing two clauses in a supplied invariant. The function’s postcondition put `forall` first. The supplied invariant put `exists` first. In writing mode we stopped immediately before the first of the two clauses, so the prefix ended before either quantifier appeared.

The J-lens showed `forall` in nine layers and `exists` in two. When we let the model write the invariant, it began with `forall`. In this case we could check the readout against the continuation the model actually chose.

In the usual ordering, `exists` appeared in 9–14 layers before an existential clause in writing and in none in reading. Much of this signal appeared from layer 47 onward, and the logit lens also picked it up. Predicting the next token could account for this observation. To look beyond the next token, we turned to words that describe how two clauses fit together.

**Words between paired clauses.**
{: id="52-likewise-a-possible-representation-of-proof-structure"}

In an in-place array transformation, one clause can describe the part already processed and a second can describe the part still untouched. The word “likewise” would make sense between the two, even if the next token in the code is `forall`.

We compared the position just before the second clause in six such pairs, one pair per program, with positions before other clauses. The J-lens showed “also,” “likewise,” “both,” or “symmetric” in about 10 layers on average before the paired clause, compared with about four before other clauses. For the logit lens, the corresponding averages were 1.7 and 0.05. In the array-reversal example, one of the words was “symmetric.”

These words clustered in layers 15–34, earlier than much of the signal for the next quantifier. One possibility is that the lens is picking up the relationship between the two clauses.

### A.3. Intervention settings

Word steering comprised 72 runs at layers 36–44 (anchor only) and 48 runs at layers 46–56 (anchor and next three tokens). As a positive control, adding the “Tokyo” direction at the last token of “The capital of France is” switched the answer from “Paris” to “Tokyo.” A matched random direction left it at “Paris.”

For the 12 exploratory structure interventions, we learned a direction from other programs by subtracting the mean activation before earlier clauses from the mean before final clauses. At strength 0.25, Qwen commented out the next clause and jumped to the final clause in two of three test programs. It wrote the final clause unchanged. The matched random direction never produced the jump. At strength 0.5, both directions disrupted generation. Other verbal continuations included `// r is max of a[0..i]` in the maximum loop and “also known as the prefix property” in another word-steering run.

For the repair runs we used local Qwen3.6-27B in bf16 on CPU, greedy decoding, and Verus 0.2026.11.29. Additive steering at layers 30–44 added a unit word direction scaled to 5%, 10%, or 20% of the activation norm. Swaps at layers 36–51 subtracted the activation’s component along the current word direction, then added the same signed coefficient times the target direction at 1×, 2×, or 4× strength. The failing loops covered index of maximum, all-distinct, digit count, selection sort, and (for swaps only) abstract counting.

### A.4. Auxiliary omissions

Across 12 programs in seven categories, the missing obligations were:

- overflow bounds such as `r <= i` (5 programs);
- loop-index bounds (2);
- "the length does not change" (2);
- carried-over preconditions (2);
- a lower bound on the loop index (1).

### A.5. Repository map

The original report identifies the following data and scripts. These references are retained for reproducibility; the underlying repository files were not supplied separately for this revision.

| What | Data | Script |
|---|---|---|
| Programs (40, all verified) | `programs2/`, `programs2/followup/` | – |
| Reading/writing readouts (J-lens, logit lens, oracle) | `records/round2/*.api.json` | `scripts/np_run2.py` |
| Exact ranks and J++ | `records/round2/*.local.json` | `scripts/local2.py` |
| Per-clause table (84 clauses) | `records/round2/invariants_table.md` | – |
| Mode B outcomes and block-end readouts | `records/round2/*.api.json` (`B`) | `scripts/np_run2.py`, `scripts/np_blockend.py` |
| Steering | `records/e1c/local.json`, `records/e1c/local2.json` | `scripts/e1c_local.py`, `scripts/e1c_local2.py` |
| Additive and swap repairs | `records/e1c/repair.json`, `records/e1c/swap.json` | `scripts/repair_steer.py`, `scripts/swap_steer.py` |
| Probe twins and readouts | `programs3/`, `records/probe_acts.pt`, `records/probe_results.json` | `scripts/probe_programs.py`, `scripts/probe_collect.py`, `scripts/probe_analyze.py` |
| Prompt nudge | `records/round2/*.nudge.json`, `*.nudgever.json` | `scripts/np_nudge.py`, `scripts/np_nudge_verify.py` |
| Pattern log with statuses and counter-examples | `phenomena.md` | – |

Concept words are counted with hand-made word lists (`scripts/jl.py`, `CONCEPTS`), including Chinese equivalents, because the model often "thinks" in Chinese tokens (e.g. 保证, "guarantee").


## References

- Gurnee et al. (2026). [Verbalizable Representations Form a Global Workspace in Language Models](https://transformer-circuits.pub/2026/workspace/). Transformer Circuits.
- Ayonrinde, K., and Lindsey, J. (2026). [J++ Lens: Jacobian Filtering Enables More Faithful Workspace Lenses](https://www.lesswrong.com/posts/nc9dHfcB22JdMzGbr/j-lens-jacobian-filtering-enables-more-faithful-workspace-lenses). [Code](https://github.com/safety-research/jpp_lens).
- nostalgebraist (2020). [Interpreting GPT: the logit lens](https://www.lesswrong.com/posts/AcKRB8wDpdaN6v6ru/interpreting-gpt-the-logit-lens).
- Turpin, M., Michael, J., Perez, E., and Bowman, S. R. (2023). [Language Models Don't Always Say What They Think: Unfaithful Explanations in Chain-of-Thought Prompting](https://arxiv.org/abs/2305.04388). NeurIPS.
- Neuronpedia. [Jacobian lens documentation](https://docs.neuronpedia.org/jacobian-lens), [API documentation](https://docs.neuronpedia.org/api/), and [released lens weights and credits](https://huggingface.co/neuronpedia/jacobian-lens).
- Qwen Team. [Qwen3.6-27B model card](https://huggingface.co/Qwen/Qwen3.6-27B).
- Verus project. [Verus repository](https://github.com/verus-lang/verus) and [Loops and invariants tutorial](https://verus-lang.github.io/verus/guide/while.html)
