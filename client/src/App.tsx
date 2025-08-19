import './App.css';
import { SignUpForm } from './components/SignUpForm';

function App() {
  return (
    <div>
      <div className="gradient"></div>
      <div className="grid"></div>
      <div className="container">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-center mb-2">Welcome</h1>
          <p className="text-center text-gray-600 mb-8">
            Join us today and create your account
          </p>
        </div>
        
        <SignUpForm />
        
        <footer className="footer">
          Built with ❤️ by{" "}
          <a href="https://app.build" target="_blank" className="footer-link">
            app.build
          </a>
        </footer>
      </div>
    </div>
  );
}

export default App;