declare module "compare-words" {
  export default function assess(solution: string, guess: string): [string, "correct" | "present" | "absent"][];
}