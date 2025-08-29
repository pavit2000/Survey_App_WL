import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './Home';
import { SurveyForm } from './Components/SurveyForm';
import TakeSurveyPage from './Components/SurveyPage';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/survey/:id" element={<TakeSurveyPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;