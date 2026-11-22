# Architectural & Code Quality Standards for AI Agents

> **Audience**: This document applies to all AI coding assistants, agents, and automated refactoring tools working on this codebase (regardless of IDE or platform: Antigravity, Cursor, Windsurf, Copilot, Claude Code, etc.).
> **Scope**: All code authored, modified, or refactored within this project must strictly comply with these rules.

---

## 1. Zero Logic in Presentation Files (`.tsx`)

### The Rule
A `.tsx` file is **strictly a declarative presentation layer**. It must never contain business logic, data transformation algorithms, complex state transitions, multi-step asynchronous orchestration, or standalone helper functions.

### Prescribed Pattern: Presenter / Custom Hook Separation
Every component with state or side effects must be paired with a dedicated companion `.ts` file (e.g., `use<ComponentName>Presenter.ts` or `use<Feature>.ts`):

```
feature/
  ├── components/
  │     ├── UserList.tsx              <-- Pure declarative JSX
  │     └── UserListItem.tsx          <-- Pure presentation subcomponent
  ├── hooks/
  │     └── useUserListPresenter.ts   <-- All state, async calls, filters, handlers
  ├── services/
  │     └── userService.ts            <-- Pure API / storage data operations
  └── constants/
        ├── constants.ts              <-- General limits, defaults, keys
        └── mock_constants.ts         <-- Mock fixtures & placeholder data
```

### General Example

```tsx
// ❌ FORBIDDEN in .tsx (Business logic, helper functions, and complex handlers inline)
function computeUserScore(user: User) {
  return user.points * 1.5 - user.penalty; // ❌ Standalone logic function in .tsx
}

export function UserDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [filter, setFilter] = useState('');
  
  const handleApprove = async (id: string) => { // ❌ Multi-step async logic in .tsx
    try {
      await api.approve(id);
      toast.success('Approved');
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err) {
      toast.error('Failed');
    }
  };

  const filtered = users.filter(u => u.name.includes(filter)); // ❌ Inline data transformation

  return <div>{/* markup */}</div>;
}
```

```tsx
// ✅ PRESCRIBED in .tsx (Pure declarative view consuming a presenter hook)
import { useUserDashboardPresenter } from '../hooks/useUserDashboardPresenter';

export function UserDashboard() {
  const { filteredUsers, filterText, onFilterChange, onApprove, isLoading } =
    useUserDashboardPresenter();

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="layout-container">
      <SearchInput value={filterText} onChange={onFilterChange} />
      <UserList items={filteredUsers} onApprove={onApprove} />
    </div>
  );
}
```

---

## 2. Centralized Constants, Mock Fixtures & Zero Magic Numbers

### The Rule
- **No hardcoded constants, strings, numbers, or mock data arrays** may be declared inline in component or service files.
- **No magic numbers**: Numbers used for pagination limits, slice sizes, timeout milliseconds, scroll thresholds, or max lengths must be named constants.
- **Categorization**:
  - `constants.ts`: For application defaults, UI size maps, query keys, route paths, and operational limits.
  - `mock_constants.ts`: For mock records, template fixtures, seed datasets, and placeholder data for in-progress or planned features.

### General Example

```ts
// ❌ FORBIDDEN: Inline mock data & magic numbers in components or services
const DEFAULT_TEMPLATES = [
  { id: '1', name: 'Standard Persona', score: 100 },
  { id: '2', name: 'Auditor Persona', score: 95 }
]; // ❌ Mock dataset inside component/page file

// In component:
if (items.length > 50) { ... }           // ❌ Magic number 50
setTimeout(() => { ... }, 300);          // ❌ Magic number 300
```

```ts
// ✅ PRESCRIBED: Centralized in constants.ts or mock_constants.ts
// constants/mock_constants.ts
export const SEED_TEMPLATES_MOCK: ReadonlyArray<TemplateRecord> = [
  { id: '1', name: 'Standard Persona', score: 100 },
  { id: '2', name: 'Auditor Persona', score: 95 },
];

// constants/feature.constants.ts
export const PAGINATION_PAGE_SIZE = 50;
export const DEBOUNCE_DELAY_MS = 300;
```

---

## 3. Strict 300-Line File Cap

### The Rule
**No code file may exceed 300 lines of code**.

### Decomposition Strategy
If a file approaches or exceeds 300 lines:
1. **Deconstruct Views**: Extract distinct visual sections (headers, modals, drawer bodies, card items, empty states) into focused subcomponents `<200` lines each.
2. **Extract Presenters**: Move all `useState`, `useEffect`, `useCallback`, and async handlers into a custom hook `<250` lines.
3. **Extract Utility Functions**: Move pure algorithms, formatters, and math functions into pure `.ts` utility files.
4. **Extract Data & Mappings**: Move arrays, schema defaults, and lookup maps into `constants.ts` or `mock_constants.ts`.

---

## 4. OOP, Class, and Domain Model Isolation

### The Rule
- Object-Oriented classes, stateful stores, simulation engines, and domain repository implementations must reside in their own dedicated files within appropriate domain/storage folders (`src/domain/`, `src/storage/`, `src/runtime/`).
- UI component files must never declare classes or manage low-level resource lifecycles directly.
- Use interface-first design: components and hooks must interact through interfaces, allowing concrete class implementations to be easily swapped.

---

## 5. Complete Modularity & Swappability

### The Rule
All features must be architected so that any component, service, or mock data source can be swapped with minimal blast radius.
- **Inversion of Control**: Components accept callbacks or interfaces rather than directly executing mutations.
- **Isolated Feature Boundaries**: Cross-feature imports should strictly consume published hooks, types, or services, never deep private component internals.
- **Mock-to-API Readiness**: Any feature running on mock fixtures (e.g. from `mock_constants.ts`) must be structured behind a service interface so transitioning to a live backend endpoint requires zero changes to the UI layer.

---

## Summary Checklist for Every Code Change

Before finalizing any task, verify that:
- [ ] No `.tsx` file contains standalone helper functions, business algorithms, or complex async handlers.
- [ ] No `.tsx` file directly defines mock data arrays or configuration constants.
- [ ] No file exceeds 300 lines of code.
- [ ] All constants, limits, and magic numbers are named and exported from `constants.ts` or `mock_constants.ts`.
- [ ] All classes and domain models are isolated in dedicated modules.
- [ ] `tsc --noEmit` compiles with 0 errors.
- [ ] All unit and integration tests pass cleanly.
