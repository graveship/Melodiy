import { Button } from '@melodiy/ui';

function LoginPage() {
  return (
    <div className="p-4 gap-y-4 flex flex-col">
      <h1 className="text-xl text-violet-700">LoginPage</h1>
      <div className="flex gap-x-10 items-center">
        <Button size={'large'}>Upload</Button>
        <Button size={'medium'}>Register</Button>
        <Button size={'small'}>Login</Button>
      </div>
      <div className="flex gap-x-10 items-center">
        <Button size={'large'} disabled>
          Upload
        </Button>
        <Button size={'medium'} disabled>
          Register
        </Button>
        <Button size={'small'} disabled>
          Login
        </Button>
      </div>
    </div>
  );
}

export { LoginPage };
