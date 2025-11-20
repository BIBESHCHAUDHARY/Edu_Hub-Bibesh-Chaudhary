import { useState } from "react";
import { Link } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Separator } from "@/components/ui/separator";
import {
  loginFormSchema,
  type LoginFormValues,
} from "@/schema/auth/login-schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    console.log(data);
  };

  return (
    <>
      <div className="flex flex-col space-y-2 pb-2">
        <h1 className="text-2xl font-semibold tracking-tight text-primary">
          Login
        </h1>
        <p className="text-sm text-muted-foreground">
          To Login, please fill the form below
        </p>
      </div>

      <Separator className="my-4" />

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full space-y-4"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    disabled={loading}
                    placeholder="Please enter your email . . ."
                    {...field}
                    className="placeholder:text-sm"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      disabled={loading}
                      placeholder="Please enter your password . . ."
                      {...field}
                      className="focus:bg-gray-100 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-sm"
                    />

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-0 top-0 h-full px-3 py-2 cursor-pointer hover:bg-transparent"
                    >
                      {showPassword ? (
                        <EyeIcon className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <EyeOffIcon className="h-4 w-4" aria-hidden="true" />
                      )}

                      <span className="sr-only">
                        {showPassword ? "Hide password" : "Show password"}
                      </span>
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={loading}
            className="h-10 w-full cursor-pointer rounded-md ml-auto"
          >
            {loading ? (
              <div className="animate-spin rounded-full border-x-2 border-white p-2"></div>
            ) : (
              "Login"
            )}
          </Button>
        </form>
      </Form>

      <div className="mt-3 flex w-full items-center justify-between">
        <Link to="/forgot-password" className="text-sm hover:text-primary">
          Forgot Password?
        </Link>

        <Link to="/sign-up" className="text-sm hover:text-primary">
          Sign Up
        </Link>
      </div>

      <div className="mt-2 w-full">
        <div className="mb-4 flex items-center gap-4">
          <hr className="grow border-t border-muted-foreground" />
          <span className="text-sm text-muted-foreground">Or</span>
          <hr className="grow border-t border-muted-foreground" />
        </div>

        <div className="flex cursor-pointer items-center justify-center gap-4 rounded-xs border border-gray-300 py-1 text-sm font-medium">
          <FcGoogle className="h-8 w-8" />
          Continue With Google
        </div>
      </div>
    </>
  );
};

export default LoginForm;
