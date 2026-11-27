# Home, Reimagined
## Product Vision
**Working title:** Home (TBC)  
**Concept:** An open-source, agent-native interface for the home  
**Status:** Early concept / exploration  
**November 2026**

---

## 1. The Vision

**A home interface that changes with your life.**

Most digital interfaces are designed around a fixed set of screens, menus and workflows. You open an application, navigate to a feature, find the information you need and complete a task.

But life at home doesn't work like that.

Sometimes you need to see what's happening this week. Sometimes you're organising meals, planning a holiday, getting the children ready for school or simply enjoying family photographs.

The information you need, and how you want to see it, changes throughout the day.

What if the interface changed with you?

We're imagining a large, beautifully designed display for the home, powered by an AI agent that can understand what your household needs and dynamically compose the most useful interface for that moment.

Not a chatbot attached to a calendar. Not another dashboard with dozens of widgets.

**A living interface that understands intent, adapts its composition and quietly becomes whatever your home needs it to be.**

And we want to build it in the open.

## 2. The Opportunity

### Household information is fragmented

Family calendars, shopping lists, photographs, meal plans, reminders, weather, school information and household tasks all exist across different applications and services.

There is rarely a single place where this information comes together in a useful, accessible way.

Existing family dashboard products, such as Skylight, address some of this fragmentation. But they largely follow traditional application models: predetermined layouts, fixed features and interfaces designed by the manufacturer.

Users adapt their behaviour to the software.

We want to explore the opposite.

### AI changes how interfaces can work

AI agents introduce the possibility of software that understands an objective rather than simply responding to individual interactions.

Instead of navigating through an application to create a view, someone could describe what they want to achieve.

The agent could select relevant information, choose appropriate components, arrange them into a coherent composition and present an interface tailored to that request.

More importantly, the resulting interface would remain interactive.

The agent doesn't replace the interface. It helps construct and operate it.

### The home is an ideal environment for this experiment

Unlike most professional applications, a household display has no single primary workflow.

Its purpose changes with context, time of day, household members and circumstances.

This makes it an unusually compelling environment for experimenting with adaptive, agent-driven interfaces.

And because the project would be something we genuinely use, we can develop it around real needs rather than hypothetical demonstrations.

## 3. The Product

Home is a self-hostable, open-source web application designed to run on a large touchscreen mounted in a shared living space.

At its simplest, it is a beautifully designed family calendar and digital photo frame.

At its most ambitious, it is an intelligent, composable interface connecting the different aspects of household life.

The product has three fundamental characteristics.

### 1. Beautiful by default

The display should feel like an object that belongs in the home, not a tablet stuck to a wall.

We envision a 27–32-inch display housed in a wooden or carefully designed frame.

The interface draws inspiration from editorial design, printed calendars and e-paper rather than conventional smart-home dashboards.

Warm backgrounds, excellent typography, generous spacing and restrained colour create an experience that feels calm and considered.

When not being used, it becomes a digital photo frame.

The technology should disappear into its surroundings.

### 2. Composable by design

Instead of building a collection of fixed screens, the application is built from reusable components.

Calendars, photographs, shopping lists, weather forecasts, meal plans, tasks and other information are independent modules that can be combined in different ways.

Each component understands its own data, behaviour, available actions and display requirements.

An interface can be assembled from these building blocks without having to write a new page for every possible situation.

### 3. Agent-native

An AI agent can understand what someone wants, access relevant household information and determine how best to present it.

The agent can change component visibility, size, hierarchy, arrangement and configuration.

It can create and save compositions, retrieve previously preferred layouts and respond to changes in household context.

The interface becomes something that can be shaped through conversation, while remaining fully usable through conventional touch interaction.

## 4. What This Looks Like in Practice

### The everyday family calendar

The default view might show the current week, important appointments, children's activities, weather and a short list of things to remember.

Everything is immediately visible and understandable at a glance.

Someone could ask:

*"Show next week, but put the children's activities first."*

The agent prioritises relevant events, changes the calendar presentation and reduces less important information.

The result isn't a written answer. It's a newly composed interface.

### Meal planning

*"Let's get food organised for next week."*

The calendar becomes secondary.

A meal planner expands into the main area, a shopping list appears alongside it, and existing appointments provide context for busier evenings.

The family can interact directly with the meal planner, move meals around and tick off ingredients.

The agent might suggest meals, but the interface remains the primary tool for making decisions.

### Preparing for a day out

*"We're going to Bristol tomorrow. Show us what we need."*

The screen transforms into a day-out dashboard.

It might include the itinerary, forecast weather, travel information, relevant calendar events and a packing checklist.

The information is brought together for one purpose rather than distributed across several applications.

### Morning routines

In the morning, the display might prioritise breakfast, the day's weather, nursery or school activities and a visual checklist for getting ready.

Components become larger, simpler and more interactive.

The interface adjusts to the people using it and the task at hand.

### Family photographs

*"Show some photographs from our summer holiday."*

The dashboard disappears.

The display becomes a full-screen digital photo frame, showing photographs from a selected collection.

There are no unnecessary controls or widgets.

The interface can return automatically to this state after a period of inactivity.

### Saving personal layouts

*"I really like this. Save it as our Sunday planning view."*

The current composition becomes a reusable preset.

Over time, the household develops a library of useful layouts without needing to manually configure everything.

The system remembers what works, but doesn't constantly redesign the interface without reason.

## 5. A Different Approach to Interface Design

The central idea is to separate **information, components and composition**.

Traditional applications typically combine these concerns into predetermined screens.

Home would treat them as three distinct layers.

### Information

A common data layer connects household information from different services.

Potential sources include:

- Google Calendar and other calendar providers
- Shopping lists and household tasks
- Weather services
- Family photo libraries
- Meal plans and recipes
- Home Assistant and smart-home devices
- Future community-created integrations

The underlying data is independent of how it appears on the display.

### Components

A curated collection of React components provides the building blocks of the interface.

Each component has defined capabilities, configuration options, responsive behaviour, accessibility requirements and interaction states.

For example, a calendar might support daily, weekly and monthly views, event filtering, prioritisation and different levels of detail.

Components should be usable independently and should not depend on AI to function.

### Composition

The composition layer determines how components are arranged.

An agent can choose which components are most relevant, allocate screen space, establish visual hierarchy and configure their behaviour.

Rather than generating arbitrary React code, it produces a structured representation of the interface.

For example:

```json
{
  "layout": "split",
  "primary": {
    "component": "mealPlanner",
    "width": "65%"
  },
  "secondary": [
    "shoppingList",
    "upcomingEvents"
  ],
  "theme": "editorial"
}
```

A layout engine validates this description and renders the appropriate React components.

This ensures layouts remain consistent, predictable and accessible while still allowing considerable flexibility.

**The agent controls composition. The design system controls quality.**

## 6. The Technology

The project would primarily use familiar web technologies, with experimental agent capabilities layered on top.

### Core application

- **Next.js / React:** Application framework and rendering.
- **TypeScript:** Shared component, data and tool contracts.
- **Tailwind CSS:** Layout and styling.
- **shadcn/ui:** Accessible component primitives where appropriate.
- **Database and authentication:** Household accounts, preferences, saved layouts and application data.
- **Provider integrations:** Calendars, photo sources and other services.

The application should run in a standard browser, independently of the physical display.

### UI SDK

UI SDK is particularly interesting for making individual interface components understandable and operable by AI agents.

A component could expose its current state, available controls and supported actions.

The agent could interact with the same capabilities available to a human user rather than treating the interface as an opaque visual surface.

We would explore using UI SDK as the agent-facing interaction layer for the component system.

However, UI SDK is not itself a complete interface composition engine. The layout schema, component registry, validation rules and renderer would be built as part of Home.

### WebMCP

WebMCP offers a way for compatible browser-based agents to discover and invoke structured capabilities exposed by the application.

Potential tools include:

- Retrieving family calendar information
- Finding free time
- Creating or proposing events
- Managing shopping lists
- Selecting photographs
- Changing display modes
- Applying saved layouts
- Requesting a new composition

This would make the application accessible to external agents where supported.

Because WebMCP remains an emerging technology, the application should not depend on it as the only route into its capabilities.

A conventional, authenticated application API would remain the foundation.

### AI orchestration

A model-independent orchestration layer would translate natural language requests into actions and layout changes.

Its responsibilities would include:

1. Understanding the user's intent.
2. Identifying relevant information and tools.
3. Selecting appropriate interface components.
4. Generating a valid layout configuration.
5. Applying the composition.
6. Responding to further interactions and feedback.

The system should support different model providers, including local models where practical.

We should also explore whether some operations can be performed without a language model.

Switching to an existing layout, changing an event filter or following a scheduled routine shouldn't require an expensive AI call.

## 7. An Interface That Adapts Proactively

Explicit instructions are only part of the vision.

Over time, Home could become more context-aware.

The display could respond to time of day, upcoming events, recurring routines and household preferences.

For example:

**Morning:** Weather, breakfast, appointments and getting-ready routines.

**Daytime:** Family calendar, household tasks and upcoming activities.

**Early evening:** Meal planning, shopping and tomorrow's commitments.

**Evening:** Family photographs and a calmer, less information-heavy display.

**Before a holiday:** Travel plans, forecasts, packing lists and relevant reminders.

These changes shouldn't necessarily require an AI agent.

A rules-based system could handle predictable transitions, while an agent could interpret unfamiliar situations or requests.

The important principle is that proactivity must feel helpful rather than intrusive.

People should always understand why the interface changed and be able to restore a previous layout.

## 8. Design Principles

### Calm technology

The display should enhance the home rather than demand attention.

Avoid unnecessary notifications, animations and visual noise.

### Intent over navigation

People should be able to express what they want to achieve without having to understand the application's structure.

### Human control

Every agent-generated interface remains fully interactive through touch.

AI should never be a prerequisite for completing basic household tasks.

### Consistency within flexibility

The layout may change, but the experience should always feel like the same product.

Typography, spacing, colours, motion and interaction patterns remain consistent.

### Accessibility from the beginning

The interface must be usable by people with different visual, motor and cognitive needs.

Large touch targets, readable typography, sufficient contrast, clear focus states and predictable behaviour should be foundational.

Agent-generated compositions must respect the same accessibility constraints as manually designed screens.

### Privacy by design

Household information is personal.

Calendar events, children's activities, photographs and daily routines require careful handling.

The project should support self-hosting, granular permissions and explicit control over which information can be shared with AI providers.

Personal photographs should not automatically be sent to external models when changing layouts.

### Open and extensible

The project should remain modular, hardware-independent and easy to extend.

People should be able to create their own components, integrations, themes and layouts.

## 9. Hardware Vision

The initial hardware concept is a 27–32-inch touchscreen mounted vertically or horizontally in a custom frame.

The primary goals are excellent image quality, reliable touch interaction and an appearance that suits a domestic environment.

### Proposed approaches

**Integrated touchscreen**

A 27-inch capacitive touchscreen provides the simplest and most reliable starting point.

It offers conventional touch interaction and straightforward integration with a Raspberry Pi or mini PC.

**32-inch 4K monitor with touch overlay**

A conventional 4K monitor combined with an infrared touch frame offers greater flexibility and potentially better image quality for photography.

This would require more experimentation with mounting, framing and touch hardware.

**Future e-paper support**

Large-format colour e-paper remains interesting for passive display modes, particularly for calendars and photographs.

However, slow refresh rates and limited interactive capabilities make it less appropriate for the initial touchscreen-focused product.

The software should remain independent of display technology so alternative hardware remains possible.

### Hardware independence

The open-source project should not require a custom device.

It should run on:

- Raspberry Pi and mini-PC-driven displays
- Repurposed touchscreen monitors
- Wall-mounted tablets
- Conventional desktop browsers
- Other compatible kiosk-style devices

Custom hardware could be documented as an example build rather than becoming a requirement.

## 10. The Open-Source Opportunity

Home should be a platform rather than a single-purpose application.

The initial family dashboard provides a useful starting point, but the underlying component and composition system could support many other use cases.

Community members could create new data integrations, component packages, layouts and themes.

A plugin architecture could allow developers to register components with a defined contract describing:

- What the component displays
- Which data it requires
- Which actions it supports
- How it can be configured
- Its minimum and preferred dimensions
- Its accessibility requirements
- The capabilities exposed to agents

The agent could then discover compatible components and use them within its layout compositions.

### Why open source?

The project is fundamentally an exploration of a new interface paradigm.

Developers should be able to inspect how it works, experiment with alternative approaches and build their own extensions.

An open-source community could also contribute a much broader range of household integrations than a small team could realistically maintain.

We envision:

- A public GitHub repository
- Clear documentation and a local development environment
- A starter collection of components
- Example hardware builds
- A simple plugin development framework
- Model-provider flexibility
- Community-created themes and integrations

The objective would be an approachable project that people can genuinely install and use, not simply an AI proof of concept.

## 11. The Minimum Viable Product

The first version should prove the core concept without becoming a complete household management platform.

The key question is:

**Can an AI agent take a collection of well-designed components and reliably compose useful, beautiful interfaces in response to natural language?**

### MVP functionality

**The display**

A responsive, fullscreen web application that works in a browser or kiosk environment.

A refined design system suitable for large touchscreens.

**Initial components**

1. Family calendar
2. Photo gallery
3. Weather
4. Shopping list
5. Meal planner
6. Household tasks

**The composition engine**

A component registry, validated layout schema and renderer capable of arranging components in different configurations.

**Agent integration**

Natural language requests that can select, configure and reposition components.

For example:

*"Show the calendar alongside tonight's meal and anything we need to buy."*

**Presets**

Save, retrieve and restore compositions.

**Photo mode**

A fullscreen photo display that can activate automatically after inactivity.

**Basic integrations**

Start with Google Calendar, a simple photo library and local application data.

### What the MVP doesn't need

The first release does not need a custom hardware product, full voice assistant, comprehensive smart-home integration, autonomous household management or dozens of community plugins.

It also doesn't need to be generating new component code dynamically.

The core experiment is whether an agent-directed composition system makes an interface more useful.

## 12. Suggested Development Roadmap

### Phase 1: Prove the interface concept

Build a browser-based prototype using React.

Create a small set of components and a structured layout renderer.

Experiment with prompts that rearrange the interface.

Establish whether generated compositions can be visually coherent, predictable and genuinely useful.

**Outcome:** A working demo of an interface that morphs in response to intent.

### Phase 2: Make it useful

Introduce real calendar integration, photograph collections, shopping lists and saved layouts.

Implement component interaction, responsive behaviour and persistent application state.

Use the prototype as a real household dashboard.

**Outcome:** An application that works without AI and becomes more useful with it.

### Phase 3: Introduce agent interoperability

Integrate UI SDK with selected components.

Expose supported application capabilities through WebMCP.

Test agent interaction against conventional backend APIs.

Explore external agents, local assistants and different model providers.

**Outcome:** A platform that humans and compatible AI agents can operate.

### Phase 4: Build the physical display

Select a 27–32-inch touchscreen and create a custom framed enclosure.

Configure the application to run in kiosk mode.

Address power management, reliability, connectivity and unattended operation.

**Outcome:** A physical household display being used daily.

### Phase 5: Open-source release

Publish the project with documentation, installation instructions, a plugin contract and example components.

Invite experimentation and community contributions.

**Outcome:** A reusable framework for building agent-native home interfaces.

### Phase 6: Explore autonomy

Introduce context-aware layouts, scheduled transitions, learned preferences and proactive assistance.

Experiment with how far an interface can adapt before the behaviour becomes unpredictable or intrusive.

**Outcome:** A home interface that responds to needs, not only commands.

## 13. Questions Worth Exploring

The project is interesting precisely because many of its underlying ideas remain unresolved.

**How much freedom should an agent have over composition?**

Should it select from predefined layouts, work within a flexible grid or construct entirely new compositions?

**Can an interface morph without becoming disorientating?**

Consistency is important. We need to understand how much variation people actually find helpful.

**When is an agent preferable to conventional software?**

Many interactions may be simpler, faster and cheaper with deterministic logic or direct API calls.

We should identify where AI genuinely improves the experience.

**Does UI SDK add value beyond a structured API?**

This project offers a practical opportunity to test that question by comparing both approaches.

**Can an agent create consistently beautiful layouts?**

The design system and composition constraints need to be strong enough to prevent ugly, confusing or unusable interfaces.

**Can the product remain private and locally controlled?**

The architecture should make it possible to keep household data private and minimise dependence on external AI services.

**Could this become something broader than a household dashboard?**

The same agent-driven composition architecture might eventually be useful for workplaces, public information displays, accessibility-focused interfaces or other shared environments.

The home is simply where we want to begin.

## 14. How We'll Know It's Working

The first measure of success isn't GitHub stars, AI novelty or how many components we support.

It's whether the display becomes a genuinely useful part of daily life.

We should look for evidence that:

- The household uses it regularly without needing to think about the technology.
- AI-generated compositions are useful more often than they need correcting.
- People can easily return to familiar views.
- Touch interactions remain straightforward.
- The screen looks beautiful when idle.
- The system remains dependable without an internet connection or an available language model, for locally supported features.
- Developers can add components without modifying the core composition engine.

A particularly useful experiment would compare agent-generated layouts with carefully designed predefined layouts.

If the adaptive system doesn't outperform a conventional dashboard in meaningful situations, we should be willing to simplify it.

## 15. The Bigger Idea

Home begins as a family calendar and digital photo frame.

But the underlying experiment is much bigger.

For decades, software interfaces have largely been designed as fixed destinations. Developers decide what screens exist, how information is organised and which interactions are possible.

AI introduces the possibility of something different.

An interface that can be assembled around an intention.

One where components remain carefully designed, but their composition is flexible.

One where people don't always have to adapt to software because software can adapt to them.

There are plenty of reasons this might not work as imagined. Agents may struggle to produce consistently good layouts. Constant adaptation might prove more frustrating than helpful. Traditional interfaces may remain preferable for many tasks.

That's exactly why it's worth building.

We want to explore those questions with a real product, used in a real home, developed in the open.

### The vision in one sentence

**An open-source home interface that brings your household's information together and intelligently reshapes itself around what you need, when you need it.**

Not another screen to manage.

A screen that understands how to be useful.
