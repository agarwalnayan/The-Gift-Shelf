import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="container-tgs flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="page-eyebrow justify-center">404</p>
      <h1 className="mt-4 font-display text-[2.4rem] font-medium leading-[1.05] tracking-[-0.025em] text-[#2a1d17] sm:text-[3rem]">
        This shelf seems to be <em className="font-normal italic text-[#742029]">empty.</em>
      </h1>
      <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#402820]/[0.6]">
        The page you&rsquo;re looking for doesn&rsquo;t exist, or it may have moved. Let&rsquo;s find you something thoughtful instead.
      </p>
      <Link to="/" className="btn-primary mt-8">
        Back to home
      </Link>
    </div>
  );
};

export default NotFoundPage;
