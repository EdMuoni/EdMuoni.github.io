<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import AppRecording from '@/components/AppRecording.vue'
import ContactCta from '@/components/ContactCta.vue'
import HouseCalculator from '@/components/HouseCalculator.vue'
import PageIntro from '@/components/PageIntro.vue'
import RequestPath from '@/components/RequestPath.vue'
import { calculate, type House } from '@/application/calculator'
import { headerPhotos } from '@/data/photos'
import { cvFile } from '@/data/profile'
import { projectPath, projectsIn } from '@/application/projects'

// The same house as in the recording. The calculator changes it, the diagram shows it.
const house = ref<House>({ rooms: 5, lights: 12, sockets: 20, cooker: true, soldOut: false })
// Recalculate the circuits and prices whenever the visitor changes the house.
const result = computed(() => calculate(house.value))

// Real problems, each with a before and an after. The code is quoted from my public thesis repository.
const problems = [
  {
    project: 'Thesis calculator',
    before: '504,10 €',
    after: '348,90 €',
    title: 'The home page showed a price the calculator never gave',
    wrong: 'My thesis had a worked example on its home page: 504,10 €. For the same flat the calculator gives 348,90 €.',
    why: 'I had typed the example in by hand, and nothing compared it with the calculator.',
    fix: 'A test now runs the calculator and looks for its numbers on the page. I put a wrong number on the page to try the test, and it still passed: it had found the right one in a code comment. Now it removes the comments first.',
    code: `private static string VisibleMarkup()
{
    var html = File.ReadAllText(HomePagePath());
    return Regex.Replace(html, @"@\\*.*?\\*@", "", RegexOptions.Singleline);
}

[Fact]
public async Task TheWorkedExampleTotal_MatchesWhatTheCalculatorActuallyReturns()
{
    var bom = await Svc<ICalculatorServices>().Calculate(WorkedExampleInput());
    var total = bom.Sum(line => line.TotalPrice);
    …`,
  },
  {
    project: 'Bill Watcher',
    before: '13.3 kWh',
    after: '13 325 kWh',
    title: 'On a German bill, 13.325 is thirteen thousand',
    wrong: 'My German test bill said 13.325 kWh. Bill Watcher read it as thirteen and a bit, and gave no warning.',
    why: 'Germany puts a dot between the thousands. Britain uses it for the decimals. The program read every number on its own.',
    fix: 'It now looks at all the numbers on the bill first. An amount like 1.315,18 shows which mark is which. If the bill doesn’t settle it, the number gets a flag, not a guess. Tests cover both countries and a bill that mixes them.',
  },
  {
    project: 'Thesis calculator',
    before: '3 in the basket',
    after: 'empty',
    title: 'You signed out, but your basket stayed',
    wrong: 'On a shared computer, the next person would see what the last one was buying. This was in my thesis app.',
    why: 'The basket belongs to the browser session, not to the account. Signing out only removed the login.',
    fix: 'I wrote the test first and saw it fail. Then I made signing out clear the whole session. A second test checks that the basket still works without an account.',
    code: `[Fact]
public async Task SigningOut_EmptiesTheCart()
{
    …
    await client.PostFormAsync("/Products", "/Cart/Add",
        new Dictionary<string, string> { ["productId"] = SeededProductId, ["quantity"] = "3" });

    Assert.Contains("3 tk", await client.GetStringAsync("/Cart"));
    …
    await client.PostFormAsync("/", "/Account/Logout", new Dictionary<string, string>());

    var cartAfterLogout = await client.GetStringAsync("/Cart");

    Assert.DoesNotContain("3 tk", cartAfterLogout);
    …`,
  },
  {
    project: 'Bill Watcher',
    before: 'my own bills',
    after: 'unseen bills',
    title: 'A good score that proved nothing',
    wrong: 'An AI model read my own test bills well. On sample bills that real suppliers publish it did much worse. It even made up a tax number.',
    why: 'I had written its instructions while looking at my own bills, so the test was too easy.',
    fix: 'I now test on bills the instructions were not written from, and a bill that can’t be read counts as wrong. A second model takes the same test. I haven’t chosen one yet: I need more sample bills first.',
  },
]
</script>

<template>
  <PageIntro
    title="Full-Stack Developer"
    lead="I build whole web apps: the database, the rules, the pages people use and the tests. I also connect apps to AI models, and check what the models answer."
    :photo="headerPhotos.software"
  >
    <ul class="chips" aria-label="What I work with">
      <li v-for="tech in ['C# / .NET', 'TypeScript', 'Vue 3', 'Rust', 'SQL Server']" :key="tech">{{ tech }}</li>
    </ul>
    <p class="btn-row buttons">
      <a href="#calculator" class="btn btn-primary">Try my calculator</a>
      <a href="#projects" class="btn">My main projects</a>
      <a :href="cvFile" class="btn" download>Download my CV</a>
    </p>
    <template #side>
      <AppRecording>
        VoltVibe, the web shop I’m building. You describe a house, and it lists the breakers and cable with prices.
        It isn’t online yet, so this is a recording, without sound.
        <RouterLink to="/projects/voltvibe">More about VoltVibe</RouterLink>
      </AppRecording>
    </template>
  </PageIntro>

  <section id="calculator" class="section">
    <div class="container">
      <h2>Change the house, get the parts</h2>
      <p class="intro">
        These are the rules from my diploma thesis, rewritten in TypeScript for this page. Like the app, they pick
        the cheapest part in stock that fits.
      </p>
      <HouseCalculator v-model="house" :result="result" />
      <p class="muted small">
        This is an estimate, not an electrical design. It counts 8 m of cable per room for every circuit, and always
        adds one enclosure and one residual-current device (RCD). The prices are the examples from my thesis.
        <a href="https://github.com/EdMuoni/EdMuoni.github.io/blob/main/src/domain/calculator.ts">Read the code</a>
      </p>
    </div>
  </section>

  <section class="section flow on-photo">
    <div class="container">
      <h2>What happens when you press the button</h2>
      <p class="intro">
        The path of this calculation through VoltVibe, with the numbers of the house above. The rules have a layer of
        their own, so I can test them without opening a page.
      </p>
      <RequestPath :house="house" :result="result" />
    </div>
  </section>

  <section class="section">
    <div class="container">
      <h2>Problems I ran into</h2>
      <ul class="problems">
        <li v-for="problem in problems" :key="problem.title" v-reveal>
          <p class="problem-project">{{ problem.project }}</p>
          <p class="change">
            <s><span class="sr-only">Before: </span>{{ problem.before }}</s>
            <span aria-hidden="true" class="arrow">→</span>
            <strong><span class="sr-only">After: </span>{{ problem.after }}</strong>
          </p>
          <h3>{{ problem.title }}</h3>
          <details>
            <summary>Read the story</summary>
            <dl>
              <dt>What went wrong</dt>
              <dd>{{ problem.wrong }}</dd>
              <dt>Why</dt>
              <dd>{{ problem.why }}</dd>
              <dt>What I did</dt>
              <dd>{{ problem.fix }}</dd>
            </dl>
            <details v-if="problem.code">
              <summary>Show the test</summary>
              <pre><code>{{ problem.code }}</code></pre>
            </details>
          </details>
        </li>
      </ul>
    </div>
  </section>

  <section id="projects" class="section band">
    <div class="container">
      <h2>My main projects</h2>
      <ul class="projects">
        <li v-for="project in projectsIn('software')" :key="project.slug">
          <div>
            <h3>
              <RouterLink :to="projectPath(project)">{{ project.title }}</RouterLink>
            </h3>
            <p class="muted fine">{{ project.context }}</p>
          </div>
          <div>
            <p>{{ project.summary }}</p>
            <p class="muted fine">{{ project.stack.join(', ') }}</p>
          </div>
        </li>
      </ul>
      <p class="more">
        There are smaller things too, and some are games you can play:
        <RouterLink to="/school">School projects</RouterLink>
      </p>
    </div>
  </section>

  <ContactCta />
</template>

<style scoped>
/* Not hidden under the sticky header after a jump. */
#calculator,
#projects {
  scroll-margin-top: 64px;
}

.buttons {
  margin: 24px 0 0;
}

.intro {
  max-width: var(--reading);
  margin-bottom: 28px;
}

.small {
  max-width: var(--reading);
  margin: 28px 0 0;
  font-size: 0.92rem;
}

.flow {
  border-top: 0;
  background: var(--deep);
}

.flow + .section {
  border-top: 0;
}

.problems {
  list-style: none;
  margin: 28px 0 0;
  padding: 0;
  display: grid;
  gap: 48px;
}

.problem-project {
  margin: 0 0 6px;
  font-weight: 600;
  color: var(--accent-text);
}

/* The bug and its fix at a glance. */
.change {
  margin: 0 0 10px;
  font-family: var(--font-serif);
  font-size: clamp(1.5rem, 5.4vw, 2.1rem);
  line-height: 1.25;
}

.change s {
  color: var(--muted);
  text-decoration-color: var(--accent);
  text-decoration-thickness: 2px;
}

.arrow {
  color: var(--accent);
}

.change strong {
  color: var(--accent-text);
}

dl {
  margin: 0;
}

dt {
  font-weight: 600;
}

dd {
  margin: 0 0 10px;
}

summary {
  width: fit-content;
  padding: 8px 0;
  font-weight: 600;
  color: var(--accent-text);
  cursor: pointer;
}

pre {
  margin: 4px 0 0;
  padding: 16px;
  border-radius: var(--radius);
  background: var(--forest-900);
  color: #effaf5;
  font-size: 0.8rem;
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.band {
  background: var(--surface);
}

/* What it is, how far it is and what it is made of: to be compared with a job ad. */
.projects {
  list-style: none;
  margin: 24px 0 0;
  padding: 0;
}

.projects li {
  display: grid;
  gap: 8px 48px;
  padding: 20px 0;
  border-top: 1px solid var(--border);
}

.projects h3 {
  margin: 0 0 4px;
}

.projects p {
  margin: 0;
}

.projects .fine {
  margin-top: 4px;
  font-size: 0.92rem;
}

.more {
  margin: 0;
  padding-top: 20px;
  border-top: 1px solid var(--border);
}

@media (min-width: 760px) {
  .problems {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 56px 48px;
  }

  .projects li {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
  }
}
</style>
