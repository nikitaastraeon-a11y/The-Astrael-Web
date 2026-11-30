import { useAuth } from "@/contexts/AuthContext";
import { peopleFor } from "@/lib/account";
import { studioBirth } from "@/lib/studioBirth";

type StudioBirth = NonNullable<ReturnType<typeof studioBirth>>;

export default function SavedSubjectPicker({ onPick }: { onPick: (name: string, birth: StudioBirth) => void }) {
  const { profile } = useAuth();
  if (!profile) return null;
  const people = [
    { id: profile.id, name: profile.full_name, birth: profile.birth },
    ...peopleFor(profile).filter((person) => !person.timeUnknown),
  ].filter((person) => person.birth);
  if (!people.length) return null;

  return <label className="block">
    <span className="al-label">Use saved birth details</span>
    <select value="" className="al-input" onChange={(event) => {
      const person = people.find((item) => item.id === event.target.value);
      const birth = studioBirth(person?.birth);
      if (person && birth) onPick(person.name, birth);
    }}>
      <option value="">Choose a person…</option>
      {people.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
    </select>
  </label>;
}
