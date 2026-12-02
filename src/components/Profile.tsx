import Image from "next/image";
import { MapPin, CalendarDays } from "lucide-react";
import type { Developer } from "@/domain/model";
export function Profile({ profile: p }: { profile: Developer }) {
  return (
    <section className="profile panel">
      <div className="profileart" aria-hidden />
      <Image
        src="/avatar.svg"
        width={76}
        height={76}
        alt="Alex Morgan’s pixel avatar"
      />
      <div className="identity">
        <div className="nameline">
          <h2>{p.name}</h2>
          <span className="handle">@{p.handle}</span>
        </div>
        <p>{p.bio}</p>
        <div className="metaline">
          <span>
            <MapPin />
            {p.location}
          </span>
          <span>
            <CalendarDays />
            Joined {p.joined}
          </span>
        </div>
      </div>
    </section>
  );
}
