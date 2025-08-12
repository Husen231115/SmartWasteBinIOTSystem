import { useEffect, useContext } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";


export default function OAuthSuccess() {
  const { login } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();


  useEffect(() => {
    const token = searchParams.get("token");
    if (token) {
      login(token);
      navigate("/dashboard");
    } else {
      navigate("/login");
    }
  }, [login, navigate, searchParams]);

  return <div>Logging you in...</div>;
}