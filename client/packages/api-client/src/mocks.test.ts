import { expect, test } from 'vitest';
import { login } from './generated/endpoints/authentication/authentication';
import { getAuthenticationMock, getLoginMockHandler } from './mocks';
import { worker } from './test/worker';

test('a tag mock answers its endpoints with schema-shaped data', async () => {
  // Arrange
  worker.use(...getAuthenticationMock());

  // Act
  const response = await login({ username: 'graveship', password: '1441' });

  // Assert
  expect(response.accessToken).toEqual(expect.any(String));
  expect(response.user.username).toEqual(expect.any(String));
});

test('a handler answers with the response it is given', async () => {
  // Arrange
  const session = { user: { id: 7, username: 'graveship', role: 0 }, accessToken: 'token' };
  worker.use(getLoginMockHandler(session));

  // Act
  const response = await login({ username: 'graveship', password: '1441' });

  // Assert
  expect(response).toEqual(session);
});
