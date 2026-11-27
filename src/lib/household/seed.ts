import { addDays, today, weekStart } from "./dates"
import type { CalendarEvent, Household, MealSlot, Recipe } from "./types"

/**
 * Sample household. Dates are generated relative to the current week so the
 * prototype always has something sensible to show. Replace with real
 * integrations (Google Calendar etc.) in phase 2.
 */

const recipes: Recipe[] = [
  {
    id: "shakshuka",
    name: "Shakshuka & flatbreads",
    minutes: 30,
    ingredients: ["Eggs", "Chopped tomatoes", "Peppers", "Flatbreads", "Feta"],
  },
  {
    id: "fish-pie",
    name: "Fish pie",
    minutes: 60,
    ingredients: ["Fish pie mix", "Potatoes", "Milk", "Peas", "Butter"],
  },
  {
    id: "dal",
    name: "Coconut dal",
    minutes: 35,
    ingredients: ["Red lentils", "Coconut milk", "Spinach", "Ginger", "Naan"],
  },
  {
    id: "tacos",
    name: "Bean tacos",
    minutes: 25,
    ingredients: ["Black beans", "Tortillas", "Avocados", "Limes", "Sour cream"],
  },
  {
    id: "roast",
    name: "Sunday roast chicken",
    minutes: 100,
    ingredients: ["Whole chicken", "Potatoes", "Carrots", "Gravy granules", "Broccoli"],
  },
  {
    id: "pasta",
    name: "Pesto pasta & greens",
    minutes: 20,
    ingredients: ["Pasta", "Pesto", "Green beans", "Parmesan"],
  },
  {
    id: "risotto",
    name: "Mushroom risotto",
    minutes: 45,
    ingredients: ["Arborio rice", "Mushrooms", "Stock cubes", "Parmesan", "Onions"],
  },
  {
    id: "pizza",
    name: "Homemade pizza night",
    minutes: 40,
    ingredients: ["Pizza dough", "Passata", "Mozzarella", "Basil"],
  },
  {
    id: "stir-fry",
    name: "Tofu stir-fry",
    minutes: 25,
    ingredients: ["Tofu", "Noodles", "Pak choi", "Soy sauce", "Spring onions"],
  },
  {
    id: "soup",
    name: "Leek & potato soup",
    minutes: 40,
    ingredients: ["Leeks", "Potatoes", "Stock cubes", "Crusty bread"],
  },
  {
    id: "salmon",
    name: "Traybake salmon",
    minutes: 30,
    ingredients: ["Salmon fillets", "New potatoes", "Asparagus", "Lemons"],
  },
  {
    id: "chilli",
    name: "Veggie chilli",
    minutes: 50,
    ingredients: ["Kidney beans", "Chopped tomatoes", "Peppers", "Rice", "Cheddar"],
  },
]

function events(ws: string): CalendarEvent[] {
  const d = (n: number) => addDays(ws, n)
  const list: CalendarEvent[] = []
  let i = 0
  const add = (e: Omit<CalendarEvent, "id">) => list.push({ id: `e${++i}`, ...e })

  for (const week of [0, 7]) {
    // School & nursery runs, weekdays
    for (let n = 0; n < 5; n++) {
      add({
        title: "School",
        date: d(week + n),
        start: "08:45",
        end: "15:15",
        members: ["iris"],
        kind: "school",
        location: "Widcombe Primary",
      })
    }
    add({ title: "Nursery", date: d(week + 0), start: "08:30", end: "15:00", members: ["theo"], kind: "school" })
    add({ title: "Nursery", date: d(week + 2), start: "08:30", end: "15:00", members: ["theo"], kind: "school" })
    add({ title: "Nursery", date: d(week + 3), start: "08:30", end: "15:00", members: ["theo"], kind: "school" })
    add({
      title: "Swimming lesson",
      date: d(week + 1),
      start: "16:30",
      end: "17:15",
      members: ["iris"],
      kind: "activity",
      location: "Leisure centre",
    })
    add({
      title: "Ballet",
      date: d(week + 3),
      start: "16:00",
      end: "16:45",
      members: ["iris"],
      kind: "activity",
      location: "Church hall",
    })
    add({
      title: "Football tots",
      date: d(week + 5),
      start: "09:30",
      end: "10:15",
      members: ["theo", "alex"],
      kind: "activity",
      location: "Rec ground",
    })
    add({ title: "Bin day — recycling", date: d(week + 2), members: [], kind: "household" })
    add({ title: "Sam in London", date: d(week + 1), start: "07:10", end: "19:30", members: ["sam"], kind: "work" })
  }

  add({
    title: "Dentist",
    date: d(2),
    start: "14:00",
    end: "14:30",
    members: ["theo", "sam"],
    kind: "appointment",
    location: "Bear Flat Dental",
  })
  add({ title: "Parents' evening", date: d(3), start: "18:00", end: "18:20", members: ["sam", "alex"], kind: "school" })
  add({ title: "Dinner with Priya & Tom", date: d(4), start: "19:30", members: ["sam", "alex"], kind: "social" })
  add({
    title: "Iris — Maya's birthday party",
    date: d(5),
    start: "14:00",
    end: "16:00",
    members: ["iris"],
    kind: "social",
    location: "Soft play, Keynsham",
  })
  add({
    title: "Grandma visiting",
    date: d(6),
    start: "12:00",
    members: ["sam", "alex", "iris", "theo"],
    kind: "social",
  })
  add({ title: "Boiler service", date: d(8), start: "08:00", end: "12:00", members: ["alex"], kind: "household" })
  add({ title: "Alex — haircut", date: d(9), start: "12:30", members: ["alex"], kind: "appointment" })
  add({
    title: "School trip: SS Great Britain",
    date: d(10),
    start: "09:00",
    end: "15:00",
    members: ["iris"],
    kind: "school",
    location: "Bristol",
  })
  add({
    title: "Theo's flu jab",
    date: d(11),
    start: "10:10",
    members: ["theo", "alex"],
    kind: "appointment",
    location: "GP surgery",
  })
  add({
    title: "Family walk — Solsbury Hill",
    date: d(12),
    start: "10:00",
    members: ["sam", "alex", "iris", "theo"],
    kind: "social",
  })
  return list
}

function meals(ws: string): MealSlot[] {
  const plan = ["pasta", "fish-pie", "tacos", "dal", "pizza", null, "roast"]
  return plan.map((recipeId, n) => ({ date: addDays(ws, n), recipeId }))
}

export function seedHousehold(): Household {
  const t = today()
  const ws = weekStart(t)
  return {
    name: "The Hartleys",
    location: "Bath",
    members: [
      { id: "sam", name: "Sam", role: "adult", tone: "var(--tone-sam)" },
      { id: "alex", name: "Alex", role: "adult", tone: "var(--tone-alex)" },
      { id: "iris", name: "Iris", role: "child", tone: "var(--tone-iris)" },
      { id: "theo", name: "Theo", role: "child", tone: "var(--tone-theo)" },
    ],
    events: events(ws),
    recipes,
    meals: [...meals(ws), ...meals(addDays(ws, 7)).map((m) => ({ ...m, recipeId: null }))],
    shopping: [
      { id: "s1", name: "Milk", done: false, source: "manual" },
      { id: "s2", name: "Bananas", done: false, source: "manual" },
      { id: "s3", name: "Bread", done: true, source: "manual" },
      { id: "s4", name: "Fish pie mix", done: false, source: "meal:fish-pie" },
      { id: "s5", name: "Tortillas", done: false, source: "meal:tacos" },
      { id: "s6", name: "Washing-up liquid", done: false, source: "manual" },
      { id: "s7", name: "Birthday card for Maya", done: false, source: "manual" },
    ],
    tasks: [
      { id: "t1", title: "Sign Iris's trip form", assignee: "sam", due: addDays(t, 1), done: false },
      { id: "t2", title: "Book car MOT", assignee: "alex", due: addDays(t, 3), done: false },
      { id: "t3", title: "Wrap Maya's present", assignee: "iris", due: addDays(ws, 4), done: false },
      { id: "t4", title: "Water the plants", assignee: "theo", due: t, done: false },
      { id: "t5", title: "Pay nursery invoice", assignee: "sam", due: addDays(t, 2), done: true },
      { id: "t6", title: "Put the bins out", assignee: "alex", due: addDays(ws, 1), done: false },
    ],
    checklists: {},
    albums: [
      album("summer", "Summer in Cornwall", [
        "cove",
        "surf",
        "harbour",
        "dunes",
        "picnic",
        "sunset",
        "rockpool",
        "lighthouse",
      ]),
      album("family", "Everyday family", ["kitchen", "garden", "bedtime", "bikes", "baking", "sofa"]),
      album("autumn", "Autumn walks", ["leaves", "forest", "conkers", "mist", "hills", "puddles"]),
    ],
  }
}

function album(id: string, name: string, seeds: string[]) {
  return {
    id,
    name,
    photos: seeds.map((s) => ({
      id: `${id}-${s}`,
      // Placeholder imagery. Swap for a local photo library integration.
      src: `https://picsum.photos/seed/home-${id}-${s}/1920/1200`,
      caption: s.charAt(0).toUpperCase() + s.slice(1),
    })),
  }
}
