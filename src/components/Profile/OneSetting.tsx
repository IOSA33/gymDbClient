import { useEffect, type ReactElement } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import Text from "../Tools/Text";
import { Link, useLocation, useNavigate } from "react-router-native";
import { Controller, type SubmitHandler, useForm } from "react-hook-form";
import useDatabase from "../../hooks/useDatabase";
import theme from "../../theme";
import { zodResolver } from "@hookform/resolvers/zod";
import { IChangeValue, IChangeValueString } from "../../schema/validationSchemas";
import type * as z from "zod";

interface ChangeSetting {
    change: string;
    currentValue: string;
    execute: string;
    id?: number;
    from: string;
}

type FormInput = z.input<typeof IChangeValueString>;
type FormOutput = z.output<typeof IChangeValueString>;

const OneSetting = (): ReactElement => {
    const { control, handleSubmit, formState: { errors }, setError, clearErrors } = useForm<FormInput, unknown, FormOutput>({
        defaultValues: {
            newValue: "",
        },
        resolver: zodResolver(IChangeValueString),
    });
    const navigate = useNavigate();
    const location = useLocation();

    const { addDataHeight, addDataWeight, changeExerciseName } = useDatabase();

    useEffect(() => {
        if (Object.keys(errors).length === 0) return;

        const timer = setTimeout(() => {
            clearErrors();
        }, 4000);

        return (): void => {
            clearTimeout(timer);
        };
    }, [errors, clearErrors]);

    const stateFromSettings = location.state as ChangeSetting | null;
    if (stateFromSettings === null) {
        return <Text>Change settings from setting page :)</Text>;
    }

    const onSubmit: SubmitHandler<FormOutput> = async (data): Promise<void> => {
        if (stateFromSettings.execute === "weight") {
            const result = IChangeValue.safeParse(data);
            if (!result.success) {
                setError("newValue", { message: result.error.issues[0]?.message ?? "Invalid value.", });
                return;
            }
            await addDataWeight(result.data.newValue);
            navigate("/profile");

        } else if (stateFromSettings.execute === "height") {
            const result = IChangeValue.safeParse(data);
            if (!result.success) {
                setError("newValue", { message: result.error.issues[0]?.message ?? "Invalid value.", });
                return;
            }
            await addDataHeight(result.data.newValue);
            navigate("/profile");

        } else if (stateFromSettings.id) {
            const id_number = Number(stateFromSettings.id);
            if (Number.isNaN(id_number)) {
            }
            await changeExerciseName(id_number, data.newValue);
            navigate("/prfile");
        } else {
            navigate("/profile");
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.buttons}>
                <Link to={stateFromSettings.from} state={{id: stateFromSettings?.id}} style={[styles.button, { backgroundColor: theme.colors.CancelButton }]} underlayColor="#db5888">
                    <Text color="white">Cancel</Text>
                </Link>
            </View>

            <View style={styles.form}>
                <View>
                    <Text>
                        You are Changing:
                        {" "}
                        <Text fontWeight="bold">{stateFromSettings.change}</Text>
                    </Text>
                    <Text style={{marginTop: 2}}>
                        Current Value:
                        {" "}
                        <Text fontWeight="bold">{stateFromSettings.currentValue}</Text>
                    </Text>
                </View>

                {errors.newValue && <Text style={[styles.error, { marginVertical: 4}]}>{errors.newValue.message}</Text>}
                <Controller
                    control={control}
                    name="newValue"
                    rules={{ required: true }}
                    render={({ field: { onChange, onBlur, value } }) => (
                        <TextInput
                            style={styles.input}
                            placeholder="Set new value"
                            placeholderTextColor="#373737"
                            onBlur={onBlur}
                            autoCapitalize="none"
                            autoCorrect={false}
                            onChangeText={onChange}
                            value={value}
                            keyboardType={stateFromSettings.id !== undefined ? "default" : "decimal-pad"}
                        />
                    )}
                />
                <Pressable onPress={() => { void handleSubmit(onSubmit)(); }} style={[styles.button, { backgroundColor: theme.colors.MainButtonBackground }]}>
                    <Text color="white">Save</Text>
                </Pressable>
            </View>

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    input: {
        borderColor: "gray",
        borderWidth: 1,
        borderRadius: theme.borders.borderRadius,
        padding: 15,
        marginTop: 8,
        backgroundColor: theme.colors.BoxBackground,
    },
    error: {
        color: "red",
    },
    buttons: {
        flexDirection: "row",
    },
    form: {
        flex: 1,
        justifyContent: "center",
    },
    button: {
        borderWidth: theme.borders.borderWidth,
        borderRadius: theme.borders.borderRadius,
        borderColor: theme.borders.borderColor,
        padding: 15,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 8,
    },
});

export default OneSetting;
