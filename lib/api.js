// The only network layer in the app. Uses XMLHttpRequest because that is what Mock.js intercepts.
export function api(method, url, body) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.onload = () => {
      let res;
      try { res = typeof xhr.response === "string" ? JSON.parse(xhr.responseText) : xhr.response; }
      catch { return reject(new Error("Bad response from server.")); }
      if (res.status >= 400) reject(Object.assign(new Error(res.error), { status: res.status }));
      else resolve(res.data);
    };
    xhr.onerror = () => reject(new Error("Network error."));
    xhr.send(body ? JSON.stringify(body) : null);
  });
}
