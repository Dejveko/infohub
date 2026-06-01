import React from 'react';
import NewsFeed from '../components/News/NewsFeed';

export default function Home() {
  return (
    <main className="feed-page">
      <header className="feed-head">
        <h1>Your Feed</h1>
        <p>The latest stories from the sources you follow.</p>
      </header>
      <NewsFeed
        endpoint="/news/feed"
        emptyMsg="Your feed is empty — choose some sources on your profile."
      />
    </main>
  );
}
