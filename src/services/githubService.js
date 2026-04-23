const getHeaders = () => {
  const token = import.meta.env.VITE_GITHUB_TOKEN;
  return token ? { Authorization: `token ${token}` } : {};
};

export const fetchUser = async (username) => {
  const res = await fetch(`https://api.github.com/users/${username}`, { headers: getHeaders() });
  if (!res.ok) {
    if (res.status === 404) throw new Error("User not found.");
    throw new Error("Failed to fetch user. Check API rate limits or token.");
  }
  return res.json();
};

export const fetchRepos = async (username) => {
  const res = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, { headers: getHeaders() });
  if (!res.ok) throw new Error("Failed to fetch repositories.");
  return res.json();
};

export const fetchRepoTree = async (owner, repo, branch = 'main') => {
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`, { headers: getHeaders() });
  if (!res.ok) {
    // try master if main fails
    const res2 = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/master?recursive=1`, { headers: getHeaders() });
    if (!res2.ok) throw new Error("Failed to fetch repository tree.");
    return res2.json();
  }
  return res.json();
};

export const fetchRepoContents = async (owner, repo, path = "") => {
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, { headers: getHeaders() });
  if (!res.ok) throw new Error("Failed to fetch repository contents.");
  return res.json();
};

// Helper to fetch file content (handle base64 decodes)
export const fetchFileContent = async (owner, repo, path) => {
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, { headers: getHeaders() });
  if (!res.ok) return null;
  const data = await res.json();
  if (data.content) {
    // Handle UTF-8 safely
    try {
      return decodeURIComponent(escape(atob(data.content)));
    } catch (e) {
      return atob(data.content);
    }
  }
  return null;
}

// Automated Context Harvester - Picks the most important source files
export const fetchDeepContext = async (owner, repo) => {
  try {
    const treeData = await fetchRepoTree(owner, repo);
    if (!treeData || !treeData.tree) return "";

    // Filter for common source code extensions
    const codeExtensions = /\.(js|jsx|ts|tsx|py|java|go|cpp|c|cs|php|rb|rs|swift|html|css|sql|md)$/i;
    
    const files = treeData.tree
      .filter(node => node.type === 'blob' && codeExtensions.test(node.path))
      .filter(node => !node.path.includes('node_modules'))
      .filter(node => !node.path.includes('package-lock.json'))
      .filter(node => !node.path.includes('.git'))
      .slice(0, 15); // Hard limit to stay within token context

    let context = `--- Repository Outline ---\n`;
    context += treeData.tree.slice(0, 40).map(n => n.path).join('\n') + '\n\n';

    const fileResults = await Promise.all(
      files.map(async (file) => {
        const content = await fetchFileContent(owner, repo, file.path);
        if (content) {
          return `FILE: ${file.path}\nCONTENT:\n${content.substring(0, 1500)}\n---\n`;
        }
        return '';
      })
    );

    return context + fileResults.join('\n');
  } catch (err) {
    console.error("Deep context harvesting failed:", err);
    return "Failed to harvest deep code context.";
  }
}
