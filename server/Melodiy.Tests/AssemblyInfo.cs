using Melodiy.Tests.Infrastructure;

// One Postgres container and one app host for the whole test run, shared by every integration test.
[assembly: AssemblyFixture(typeof(MelodiyApiFactory))]
