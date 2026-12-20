import type { ProgramInterface, StudyInterface } from "./interfaces";

export function featuredStudies(programs: ProgramInterface[], studies: StudyInterface[], pins = "") {
  const available = programs.flatMap(program => program.slug && program.id
    ? studies.filter(s => s.programId === program.id && s.slug && s.image && s.id).map(study => ({ program, study }))
    : []);
  const selected: typeof available = [];
  for (const id of pins.split(",").map(value => value.trim())) {
    const match = available.find(item => item.study.id === id);
    if (match && !selected.includes(match)) selected.push(match);
    if (selected.length === 4) return selected;
  }
  for (const item of available) {
    const age = item.program.age;
    if (age && !selected.some(entry => entry.program.age === age)) selected.push(item);
    if (selected.length === 4) break;
  }
  return selected;
}
