import Button from '../../components/common/Button';

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-display text-5xl font-extrabold text-[#F59E0B]">404</p>
      <h1 className="mt-3 font-display text-2xl font-bold text-[#3B0764]">Page Not Found</h1>
      <p className="mt-2 text-sm text-[#716B78]">
        The page you are looking for does not exist or has been moved.
      </p>
      <Button to="/" className="mt-6">
        Back to Home
      </Button>
    </section>
  );
}
