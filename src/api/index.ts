import { Hono } from 'hono';
import { cors } from "hono/cors";
import { drizzle } from "drizzle-orm/d1";
import { posts, subscribers, contacts } from "./database/schema";
import { eq, desc, and } from "drizzle-orm";

type Env = { DB: D1Database; BUCKET: R2Bucket };

const app = new Hono<{ Bindings: Env }>().basePath('api');

app.use(cors({ origin: "*" }));

// ---- POSTS ----

// Get all published posts (with optional category + tag filter)
app.get('/posts', async (c) => {
  const db = drizzle(c.env.DB);
  const category = c.req.query('category');
  const tag = c.req.query('tag');
  const status = c.req.query('status') ?? 'published';

  let conditions: any[] = [];
  if (status) conditions.push(eq(posts.status, status));
  if (category) conditions.push(eq(posts.category, category));

  let results = await db
    .select()
    .from(posts)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(posts.createdAt));

  if (tag) {
    results = results.filter(p => p.tags.split(',').map(t => t.trim()).includes(tag));
  }

  return c.json(results);
});

// Get single post by slug
app.get('/posts/:slug', async (c) => {
  const db = drizzle(c.env.DB);
  const slug = c.req.param('slug');
  const [post] = await db.select().from(posts).where(eq(posts.slug, slug));
  if (!post) return c.json({ error: 'Not found' }, 404);
  return c.json(post);
});

// Create post
app.post('/posts', async (c) => {
  const db = drizzle(c.env.DB);
  const body = await c.req.json();
  const now = new Date().toISOString();
  const words = (body.body || '').split(/\s+/).length;
  const readingTime = Math.max(1, Math.round(words / 200));
  const slug = body.slug || body.title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();

  const [created] = await db.insert(posts).values({
    title: body.title,
    slug,
    excerpt: body.excerpt ?? '',
    body: body.body ?? '',
    category: body.category ?? 'essay',
    tags: body.tags ?? '',
    status: body.status ?? 'draft',
    coverImage: body.coverImage ?? '',
    readingTime,
    createdAt: now,
    updatedAt: now,
  }).returning();
  return c.json(created, 201);
});

// Update post
app.put('/posts/:id', async (c) => {
  const db = drizzle(c.env.DB);
  const id = Number(c.req.param('id'));
  const body = await c.req.json();
  const now = new Date().toISOString();
  const words = (body.body || '').split(/\s+/).length;
  const readingTime = Math.max(1, Math.round(words / 200));
  const [updated] = await db.update(posts).set({
    title: body.title,
    slug: body.slug,
    excerpt: body.excerpt,
    body: body.body,
    category: body.category,
    tags: body.tags,
    status: body.status,
    coverImage: body.coverImage,
    readingTime,
    updatedAt: now,
  }).where(eq(posts.id, id)).returning();
  if (!updated) return c.json({ error: 'Not found' }, 404);
  return c.json(updated);
});

// Delete post
app.delete('/posts/:id', async (c) => {
  const db = drizzle(c.env.DB);
  const id = Number(c.req.param('id'));
  await db.delete(posts).where(eq(posts.id, id));
  return c.json({ success: true });
});

// ---- TAGS ----
app.get('/tags', async (c) => {
  const db = drizzle(c.env.DB);
  const allPosts = await db.select({ tags: posts.tags }).from(posts).where(eq(posts.status, 'published'));
  const tagSet = new Set<string>();
  allPosts.forEach(p => p.tags.split(',').map(t => t.trim()).filter(Boolean).forEach(t => tagSet.add(t)));
  return c.json(Array.from(tagSet).sort());
});

// ---- SUBSCRIBERS ----
app.post('/subscribe', async (c) => {
  const db = drizzle(c.env.DB);
  const body = await c.req.json();
  const now = new Date().toISOString();
  try {
    const [sub] = await db.insert(subscribers).values({
      email: body.email,
      name: body.name ?? '',
      subscribedAt: now,
    }).returning();
    return c.json(sub, 201);
  } catch {
    return c.json({ error: 'Already subscribed' }, 409);
  }
});

app.get('/subscribers', async (c) => {
  const db = drizzle(c.env.DB);
  const all = await db.select().from(subscribers).orderBy(desc(subscribers.subscribedAt));
  return c.json(all);
});

// ---- CONTACT ----
app.post('/contact', async (c) => {
  const db = drizzle(c.env.DB);
  const body = await c.req.json();
  const now = new Date().toISOString();
  const [msg] = await db.insert(contacts).values({
    name: body.name,
    email: body.email,
    message: body.message,
    sentAt: now,
  }).returning();
  return c.json(msg, 201);
});

// ---- FILE UPLOAD ----
app.post('/upload', async (c) => {
  const formData = await c.req.formData();
  const file = formData.get('file') as File | null;
  if (!file) return c.json({ error: 'No file provided' }, 400);

  const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif'];
  if (!allowed.includes(file.type)) {
    return c.json({ error: 'Only images are supported (jpg, png, gif, webp)' }, 400);
  }

  const ext = file.name.split('.').pop() ?? 'png';
  const key = `uploads/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const buffer = await file.arrayBuffer();

  await c.env.BUCKET.put(key, buffer, {
    httpMetadata: { contentType: file.type },
  });

  const url = `/api/files/${key}`;
  return c.json({ url, key });
});

// Serve uploaded files from R2
app.get('/files/*', async (c) => {
  const key = c.req.path.replace('/api/files/', '');
  const obj = await c.env.BUCKET.get(key);
  if (!obj) return c.json({ error: 'Not found' }, 404);
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set('cache-control', 'public, max-age=31536000');
  return new Response(obj.body, { headers });
});

// ---- SEED (dev only) ----
app.post('/seed', async (c) => {
  const db = drizzle(c.env.DB);
  const now = new Date().toISOString();
  const samplePosts = [
    {
      title: "The Weight of Unfinished Letters",
      slug: "weight-of-unfinished-letters",
      excerpt: "There is a drawer in my childhood home filled with letters I never sent — confessions, apologies, declarations of love addressed to people who have since moved on or passed away.",
      body: `# The Weight of Unfinished Letters

There is a drawer in my childhood home filled with letters I never sent — confessions, apologies, declarations of love addressed to people who have since moved on or passed away.

My mother found them once, when I was seventeen. She held each one with careful fingers, as though they might dissolve, and set them back without a word. That silence said everything I needed to know about the weight of things left unsaid.

## The Archaeology of Intention

We speak often of the things we've done — the words hurled in anger, the doors slammed, the bridges we've lit on fire. But what of the things we *almost* did? The letters drafted at 2 a.m., the phone picked up and set down again, the apologies rehearsed in the mirror until they lost all meaning?

I've come to believe these unfinished acts form their own kind of autobiography. More honest, perhaps, than the polished stories we tell at dinner parties. They are evidence of who we were in our most unguarded moments — before the fear settled in, before we decided the other person wasn't worth the vulnerability.

## What the Drawer Holds

There is a letter to my father, written when I was twenty-three and furious about something I can no longer name. The handwriting is jagged, pressed so hard the pen nearly tore through. I read it now and barely recognize the person who wrote it — but I remember exactly how she felt.

There is a letter to a woman named Clara, who was my closest friend for six years and then, quite suddenly, wasn't. I never explained why I pulled away. Neither did she. The letter is an explanation, but it's also a question I was too afraid to ask aloud: *Was any of it real?*

And there is a letter to myself, written at midnight on my thirtieth birthday, addressed to the person I hoped I'd become by forty. I'm not sure I want to read that one yet.

## On the Courage of Sending

Perhaps the drawer is not a failure of nerve but a record of desire — proof that I *wanted* to reach across the distance, even when I couldn't. There is something quietly moving about that. A person who never drafts the letter doesn't care enough to try.

Still. I'm learning that the gap between the letter written and the letter sent is where regret makes its home.

The next one I finish, I'm going to send.`,
      category: "essay",
      tags: "memory, letters, introspection",
      status: "published",
      coverImage: "",
      readingTime: 4,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now,
    },
    {
      title: "On Loneliness in Crowded Rooms",
      slug: "loneliness-in-crowded-rooms",
      excerpt: "The most acute loneliness I have ever felt was not in isolation but surrounded by people who knew my name and laughed at my jokes and had no idea who I was.",
      body: `# On Loneliness in Crowded Rooms

The most acute loneliness I have ever felt was not in isolation but surrounded by people who knew my name and laughed at my jokes and had no idea who I was.

There is a particular species of aloneness that wears the mask of belonging. You move through the party like water through a crowd — present, fluid, leaving no real trace. People touch your arm when they laugh. They ask how you've been. You answer with the approved version of yourself, the edited one, and they nod, satisfied, and drift away.

## The Performance of Fine

I have become very good at performing fine. It is a skill acquired young, sharpened by necessity, and I am not sure whether to be proud of it or to grieve it.

"Fine" is not a lie, exactly. It is a compression. A narrowing of the full, unwieldy truth into something socially portable. You cannot hand a stranger the whole weight of your interior life in the ten seconds between the hors d'oeuvres and the wine refill. So you compress. You smile. You make the joke.

And then you drive home alone and feel the silence like a physical thing.

## What We Mean When We Say Connection

I've been thinking about what connection actually requires, as opposed to what we've agreed to accept as its substitute. Connection requires witness — someone seeing you clearly, without the performance, and not flinching. That is far rarer and far more fragile than proximity or familiarity.

I have acquaintances I've known for fifteen years who do not know my father died when I was twelve. I have met strangers on overnight trains who know things about me I've never told anyone else. The container matters less than the willingness to be honest inside it.

## The Gift of the Other Lonely People

The strange consolation is this: most people in the crowded room feel exactly what you feel. The woman refilling her glass for the third time. The man checking his phone by the window. The couple who have stopped talking to each other but haven't gone home yet.

Loneliness is not proof that you are defective or unlovable. It is proof that you are paying attention. That you want something real and you haven't given up on finding it.

That, at least, is worth something.`,
      category: "essay",
      tags: "loneliness, connection, introspection, society",
      status: "published",
      coverImage: "",
      readingTime: 5,
      createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now,
    },
    {
      title: "The Last Tenant",
      slug: "the-last-tenant",
      excerpt: "The woman in apartment 4B had lived there for forty-one years when the building was sold. She was the last one left — everyone else had been bought out, moved on, or died.",
      body: `# The Last Tenant

The woman in apartment 4B had lived there for forty-one years when the building was sold. She was the last one left — everyone else had been bought out, moved on, or died.

Her name was Irene Marsh, and she had no intention of going anywhere.

---

The new owners sent a man named Douglas. He had a briefcase and sympathetic eyes and wore the particular expression of someone who delivers bad news professionally. Irene made him tea. She set out a small plate of butter cookies that were slightly stale. She sat across from him at the kitchen table and waited.

"Mrs. Marsh," Douglas began, "I want you to know that we understand this has been your home for a long time—"

"Forty-one years," she said. "My husband died in the bedroom. My daughter learned to walk in this hallway." She gestured toward the narrow corridor. "She's fifty-three now. Lives in Portland."

Douglas looked at the cookies. "We'd like to offer you a very generous package—"

"How much?"

He named a figure. It was, she had to admit, quite a lot of money. She thought about her daughter in Portland, who had a house with a yard and a spare room she'd offered twice.

"No," Irene said.

---

They sent Douglas back three more times. Each time she made tea. Each time she said no. 

What Douglas didn't understand — what she couldn't explain without sounding like a woman coming apart — was that the apartment wasn't just a place she lived. It was a record. Every scratch on the doorframe where they'd measured her daughter's height. The ghost of a water stain on the ceiling that looked, in a certain light, like a running horse. The window above the sink where she'd watched forty-one winters arrive and retreat.

You couldn't relocate a life. You could only leave it behind.

---

In the end, it was her daughter who came. Not Douglas. Eleanor drove down from Portland on a Thursday and sat at the same kitchen table and didn't say anything for a long time.

"Mom," she finally said. "What are you holding on to?"

Irene looked around at the walls. At the doorframe. At the window.

"Everything," she said. "The same as anyone."

Eleanor reached across the table and took her mother's hand. They sat like that while the afternoon light moved across the floor, slow and golden, the way it always had.

Outside, a crane had arrived. The building next door had already come down.`,
      category: "story",
      tags: "grief, home, loss, character study",
      status: "published",
      coverImage: "",
      readingTime: 6,
      createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now,
    },
    {
      title: "Three in the Morning",
      slug: "three-in-the-morning",
      excerpt: "She called me at 3 a.m. the way she always did when the world felt too large — and I answered, the way I always did, because some numbers you just pick up.",
      body: `# Three in the Morning

She called me at 3 a.m. the way she always did when the world felt too large — and I answered, the way I always did, because some numbers you just pick up.

"I'm outside your building," she said.

I looked at the ceiling. "Of course you are."

---

Nadia and I had a relationship that didn't have a name. Not lovers, exactly, though we had been once, briefly, in a way that changed nothing and everything. Not just friends. Something older and stranger — two people who had decided, without ever saying so, that they were each other's emergency contact for the soul.

I buzzed her up. She came in wearing a coat over what appeared to be pajamas and carrying a bottle of wine she'd already opened.

"I didn't want to drink alone," she said.

"You're drinking alone right now."

"I'm drinking *toward* company." She held up the bottle. "There's a difference."

---

We sat on the floor, the way we always ended up on the floor, backs against the couch with the city-glow coming through the window. She told me about the thing she'd found out — about her brother, about the money, the specifics of which I won't put here because they're not mine to tell. I listened. I didn't try to fix it. I'd learned, over years, that Nadia didn't come at 3 a.m. for solutions. She came to be heard by someone who already knew the whole story.

"I don't know what to do," she said.

"You don't have to know at 3 a.m."

She leaned her head against my shoulder. "What's the statute of limitations on not knowing?"

"Longer than you think," I said.

---

She fell asleep on my couch around 4:30. I covered her with a blanket and stood there for a moment, looking at her face — slack and unguarded and young in the way sleeping people get.

I thought about all the 3 a.m.'s. All the floors. All the wine that had been more about presence than pleasure. I thought about how we'd never named what we were to each other, and how that namelessness was maybe its own kind of freedom — permission to be exactly what was needed, without a template, without a script.

I turned off the lamp and went to bed.

In the morning, she made coffee and we didn't talk about any of it. We didn't have to. That was the whole point.`,
      category: "story",
      tags: "friendship, night, intimacy, voice",
      status: "published",
      coverImage: "",
      readingTime: 5,
      createdAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now,
    },
    {
      title: "In Defense of Slowness",
      slug: "in-defense-of-slowness",
      excerpt: "We have mistaken speed for progress and busyness for virtue. A short argument for doing less, more deliberately.",
      body: `# In Defense of Slowness

We have mistaken speed for progress and busyness for virtue, and I'm not sure we even noticed when it happened.

There was a summer when I was nine years old when I spent three weeks doing almost nothing. I lay in the grass. I read the same book twice. I learned the names of clouds. I was, by every adult metric I now use to evaluate my days, spectacularly unproductive. And I remember it as one of the best summers of my life.

## The Tyranny of Output

Somewhere we absorbed the idea that a good day is a full day — a day with a completed list, a cleared inbox, a measurable output. We track our hours, quantify our productivity, optimize our routines. We feel vaguely guilty sleeping in, reading for pleasure, sitting with a cup of coffee without also doing something else.

The problem isn't discipline. Discipline is fine. The problem is we've colonized rest with the logic of production. We take "restorative" walks. We do "active" recovery. Even our leisure is organized around what it produces — better sleep, sharper focus, more sustainable output.

We've forgotten how to be without becoming.

## What Slowness Allows

Fast thinking is efficient. It pattern-matches, it executes, it moves. But it doesn't discover. The strange new thought, the sideways connection, the question you didn't know you had — these come in the gaps. In the walks without podcasts. In the long baths. In the staring out the window at nothing in particular.

Every significant insight I have ever had came when I was doing something that looked, from the outside, like nothing.

## A Modest Proposal

I am not arguing for idleness. I am arguing for *pace* — for the recovery of a rhythm that includes unhurried hours, open afternoons, evenings without agenda. For the radical act of doing one thing at a time and doing it all the way.

Go slowly. Let some things take longer than they need to. Allow yourself to be bored. Watch what happens in the space you create.

It won't feel productive. That's the whole point.`,
      category: "essay",
      tags: "slowness, productivity, culture, philosophy",
      status: "published",
      coverImage: "",
      readingTime: 4,
      createdAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: now,
    },
  ];

  for (const p of samplePosts) {
    await db.insert(posts).values(p).onConflictDoNothing();
  }

  return c.json({ seeded: samplePosts.length });
});

app.get('/ping', (c) => c.json({ message: `Pong! ${Date.now()}` }));

export default app;
