import Image from "next/image";
import { MapPin, CalendarDays } from "lucide-react";
import type { Developer } from "@/domain/model";
import type { PublicProfile } from "@/domain/github";
export function Profile({
  profile: p,
  live,
}: {
  profile: Developer;
  live?: PublicProfile;
}) {
  return (
    <section className="profile panel">
      <div className="profileart" aria-hidden />
      {(!live || live.avatar) && (
        <Image
          unoptimized
          loading="eager"
          referrerPolicy="no-referrer"
          src={live?.avatar ?? "/avatar.svg"}
          width={76}
          height={76}
          alt={p.handle + " avatar"}
        />
      )}
      <div className="identity">
        <div className="nameline">
          <h2>{p.name}</h2>
          <span className="handle">@{p.handle}</span>
        </div>
        <p>{p.bio}</p>
        <div className="metaline">
          <span>
            <MapPin />
            {p.location || "Location unavailable"}
          </span>
          <span>
            <CalendarDays />
            Joined {p.joined}
          </span>
          {live?.website && (
            <a href={live.website} rel="noreferrer">
              {new URL(live.website).hostname}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
