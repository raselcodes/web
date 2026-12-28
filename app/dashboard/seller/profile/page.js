import ProfileForm from "@/components/ProfileForm";
import Protected from "@/components/Protected";
function Inner(){ return <div><h1 className="text-3xl font-extrabold mb-5">Seller Profile</h1><ProfileForm seller/></div>; }
export default function SellerProfile(){ return <Protected roles={["seller","admin"]}><Inner/></Protected>; }
