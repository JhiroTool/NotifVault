/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

test('renders the onboarding screen when notification access is off', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });

  const json = JSON.stringify(renderer?.toJSON());
  expect(json).toContain('Never lose an important notification again.');
  expect(json).toContain('Open notification access settings');

  await ReactTestRenderer.act(async () => {
    renderer?.unmount();
  });
});
