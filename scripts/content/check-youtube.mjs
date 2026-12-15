// Check YouTube video IDs exist and can be embedded (via YouTube's public oEmbed).
//   node scripts/content/check-youtube.mjs <id> [<id> ...]
// Prints: id <TAB> ok|FAIL <TAB> title <TAB> channel
const ids = process.argv.slice(2);
for (const id of ids) {
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`;
  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.log(`${id}\tFAIL ${res.status}`);
      continue;
    }
    const j = await res.json();
    console.log(`${id}\tok\t${j.title}\t${j.author_name}`);
  } catch (e) {
    console.log(`${id}\tFAIL ${e.message}`);
  }
}
