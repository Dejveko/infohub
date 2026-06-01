import React from 'react';
import NewsFeed from '../components/News/NewsFeed';

export default function Explore() {
  return (
    <main className="feed-page">
      <header className="feed-head">
        <h1>Explore</h1>
        <p>Discover stories across every source on InfoHub — filter by category below.</p>
      </header>
      <NewsFeed endpoint="/news/explore" emptyMsg="Nothing to show right now." />
    </main>
  );
}
