useEffect(() => {
  fetch("/api/analytics")
    .then(res => res.json())
    .then(data => setMoodData(data));
}, []);