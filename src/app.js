const STORAGE_KEY = "react4.practice.items";

const starterExercises = [
  {
    id: crypto.randomUUID(),
    title: "Build a counter with increment and decrement buttons",
    category: "State",
    minutes: 15,
    completed: true,
    favorite: false,
  },
  {
    id: crypto.randomUUID(),
    title: "Render a list of users with reusable cards",
    category: "Components",
    minutes: 25,
    completed: false,
    favorite: true,
  },
  {
    id: crypto.randomUUID(),
    title: "Create a controlled form with validation",
    category: "Forms",
    minutes: 30,
    completed: false,
    favorite: true,
  },
  {
    id: crypto.randomUUID(),
    title: "Filter products by search text and category",
    category: "Lists",
    minutes: 35,
    completed: false,
    favorite: false,
  },
];

function loadExercises() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : starterExercises;
  } catch {
    return starterExercises;
  }
}

function App() {
  const [exercises, setExercises] = React.useState(loadExercises);
  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState("State");
  const [minutes, setMinutes] = React.useState(20);
  const [filter, setFilter] = React.useState("all");
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(exercises));
  }, [exercises]);

  const stats = React.useMemo(() => {
    const completed = exercises.filter((exercise) => exercise.completed).length;
    const totalMinutes = exercises.reduce((sum, exercise) => sum + Number(exercise.minutes), 0);

    return {
      total: exercises.length,
      active: exercises.length - completed,
      completed,
      totalMinutes,
    };
  }, [exercises]);

  const filteredExercises = React.useMemo(() => {
    return exercises
      .filter((exercise) => {
        if (filter === "active") return !exercise.completed;
        if (filter === "completed") return exercise.completed;
        if (filter === "favorite") return exercise.favorite;
        return true;
      })
      .filter((exercise) =>
        exercise.title.toLowerCase().includes(query.trim().toLowerCase()) ||
        exercise.category.toLowerCase().includes(query.trim().toLowerCase())
      );
  }, [exercises, filter, query]);

  function addExercise(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    setExercises((current) => [
      {
        id: crypto.randomUUID(),
        title: cleanTitle,
        category,
        minutes: Number(minutes),
        completed: false,
        favorite: false,
      },
      ...current,
    ]);
    setTitle("");
    setCategory("State");
    setMinutes(20);
  }

  function updateExercise(id, patch) {
    setExercises((current) =>
      current.map((exercise) => (exercise.id === id ? { ...exercise, ...patch } : exercise))
    );
  }

  function deleteExercise(id) {
    setExercises((current) => current.filter((exercise) => exercise.id !== id));
  }

  function resetPractice() {
    setExercises(starterExercises);
    setFilter("all");
    setQuery("");
  }

  return (
    <main className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">React4 repo</p>
          <h1>React Practice Dashboard</h1>
          <p>Practice the React patterns you use every day: state, props, forms, lists, filters, and effects.</p>
        </div>
        <button className="reset-button" type="button" onClick={resetPractice}>Reset Practice</button>
      </header>

      <section className="stats" aria-label="Practice stats">
        <Stat label="Total" value={stats.total} />
        <Stat label="Active" value={stats.active} />
        <Stat label="Completed" value={stats.completed} />
        <Stat label="Minutes" value={stats.totalMinutes} />
      </section>

      <form className="practice-form" onSubmit={addExercise}>
        <label>
          <span>Exercise</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Add a React practice task..."
            maxLength="90"
          />
        </label>
        <label>
          <span>Category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>State</option>
            <option>Components</option>
            <option>Forms</option>
            <option>Lists</option>
            <option>Effects</option>
          </select>
        </label>
        <label>
          <span>Minutes</span>
          <input
            type="number"
            min="5"
            max="180"
            value={minutes}
            onChange={(event) => setMinutes(event.target.value)}
          />
        </label>
        <button type="submit">Add Practice</button>
      </form>

      <section className="toolbar">
        <div className="filters">
          {["all", "active", "completed", "favorite"].map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? "selected" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <input
          className="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search practice"
        />
      </section>

      <section className="exercise-list">
        {filteredExercises.length === 0 ? (
          <div className="empty">
            <h2>No exercises found</h2>
            <p>Add a new one or change your search/filter.</p>
          </div>
        ) : (
          filteredExercises.map((exercise) => (
            <article className={`exercise ${exercise.completed ? "done" : ""}`} key={exercise.id}>
              <input
                type="checkbox"
                checked={exercise.completed}
                onChange={() => updateExercise(exercise.id, { completed: !exercise.completed })}
                aria-label={`Mark ${exercise.title} complete`}
              />
              <div className="exercise-body">
                <h2>{exercise.title}</h2>
                <div className="meta">
                  <span>{exercise.category}</span>
                  <span>{exercise.minutes} min</span>
                  {exercise.favorite && <strong>Favorite</strong>}
                </div>
              </div>
              <div className="actions">
                <button
                  type="button"
                  className={exercise.favorite ? "star active" : "star"}
                  onClick={() => updateExercise(exercise.id, { favorite: !exercise.favorite })}
                  aria-label="Toggle favorite"
                >
                  ★
                </button>
                <button type="button" className="delete" onClick={() => deleteExercise(exercise.id)}>
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
