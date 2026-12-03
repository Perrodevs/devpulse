import { useState } from "react";
import { useRouter } from "@/desktop/navigation";
import { Search } from "lucide-react";
import { normalizeUsername } from "@/lib/username";

export { rememberProfile } from "@/analytics/history";
export function recentNames() {
  try {
    const list: unknown = JSON.parse(
      localStorage.getItem("devpulse-recent") ?? "[]",
    );
    return Array.isArray(list)
      ? list
          .filter(
            (n): n is string =>
              typeof n === "string" && normalizeUsername(n) === n,
          )
          .slice(0, 6)
      : [];
  } catch {
    return [];
  }
}
export function ProfileSearch() {
  const router = useRouter();
  const [input, setInput] = useState(""),
    [invalid, setInvalid] = useState(false),
    [recent, setRecent] = useState<string[]>([]);
  return (
    <form
      className="profile-search"
      onSubmit={(e) => {
        e.preventDefault();
        const name = normalizeUsername(input);
        setInvalid(!name);
        if (name) {
          router.push("/developer/" + name);
          setInput("");
        }
      }}
    >
      <label>
        <Search size={16} />
        <input
          aria-label="GitHub username or profile URL"
          placeholder="GitHub username or profile URL"
          value={input}
          list="recent-profiles"
          maxLength={100}
          onFocus={() => setRecent(recentNames())}
          onChange={(e) => {
            setInput(e.target.value);
            setInvalid(false);
          }}
        />
      </label>
      <datalist id="recent-profiles">
        {recent.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>
      <button className="button" type="submit">
        Explore profile
      </button>
      {invalid && (
        <span role="alert">
          Enter a username or an https://github.com profile URL.
        </span>
      )}
    </form>
  );
}
