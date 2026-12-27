import { type ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { Link } from "react-router-native";

import Text from "../Tools/Text";
import theme from "../../theme";

interface IState {
    change: string;
    currentValue: number;
    execute: string;
}

interface ItemProps {
    to: string;
    name: string;
    goal: number;
    done: number;
    state?: IState;
};

const Item = ({ to, name, goal, done, state }: ItemProps): ReactElement => {
    return (
        <Link to={to} style={styles.boxInfo} state={state} underlayColor={theme.colors.WhiteBoxPressed}>
            <View>
                <Text fontWeight="bold">{name}</Text>
                <Text>
                    Goal:
                    {" "}
                    {goal}
                </Text>
                <Text>
                    Done:
                    {" "}
                    {done}
                </Text>
            </View>
        </Link>
    );
};

const styles = StyleSheet.create({
    boxInfo: {
        fontSize: 30,
        fontWeight: "bold",
        alignSelf: "flex-start",
        justifyContent: "center",
        margin: 10,
        padding: 25,
        borderWidth: theme.borders.borderWidth,
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        backgroundColor: theme.colors.BoxBackground,
    },
});

export default Item;
