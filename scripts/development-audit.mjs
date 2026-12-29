// Read-only current closure audit. Historical generated report is archived, never recreated.
import {readDocsContract,checkMarkdownLinks} from './docs-contract.mjs';
const {trace,scope}=readDocsContract(),links=checkMarkdownLinks();
console.log(JSON.stringify({scope,acceptance:trace.phase5.acceptanceCounts,markdownFiles:links.files,localLinks:links.links,linkFailures:links.failures},null,2));
if(links.failures.length)process.exitCode=1;
