import { useEffect } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomePasenger from "../screens/HomePasenger";
import { Entypo } from "@expo/vector-icons";
import { FontAwesome5 } from "@expo/vector-icons";
import Profile from "../screens/Profile";
import HomeDriverPrivate from "../screens/HomeDriverPrivate";
import LoadFuel from "../screens/LoadFuel"
import Header from "../components/Header";

const Tab = createBottomTabNavigator();

const AppNavigation = ({ role, setIsLogued }) => {

  useEffect(() => {}, []);
  
  return (
    <Tab.Navigator>
      {role == "Pasenger" ? <Tab.Screen
        name="Home"
        component={HomePasenger}
        options={{
          header: () => <Header />,
          tabBarLabel: "Home",
          tabBarIcon: () => <Entypo name="home" color="#666666" size={26} />,
        }}
      /> :
      role == "Inspector" ? 
      <Tab.Screen
        name="Home"
        component={LoadFuel}
        options={{
          header: () => <Header />,
          tabBarLabel: "Home",
          tabBarIcon: () => <Entypo name="home" color="#666666" size={26} />,
        }}
      /> :
      <Tab.Screen
        name="Viajes"
        component={HomeDriverPrivate}
        options={{
          header: () => <Header />,
          tabBarLabel: "Viajes",
          tabBarIcon: () => (
            <FontAwesome5 name="bus" size={26} color="#666666" />
          ),
        }}
      />}
      <Tab.Screen
        name="Profile"
        options={{
          header: () => <Header />,
          tabBarLabel: "Perfil",
          tabBarIcon: () => <Entypo name="user" color="#666666" size={26} />,
        }}
      >
        {(props) => <Profile {...props} setIsLogued={setIsLogued} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default AppNavigation;
